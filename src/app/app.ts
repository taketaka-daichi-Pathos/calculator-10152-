import { Component, signal,computed } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App {
  //初期値を Taketaka10152
  displayValue = signal('0');
  //displayValue(電卓の画面)、signal（中身が変わったら周りに知らせる箱）
  isInitial = signal(true);
  isResult = signal(false);//isResult計算した結果ですか？という意味だから「falseでいいえまだですという意味になる」
  //デフォルトではfalse、どんどん数字が並んでいく、falseは数字を入力してモード
  //=を押すとTrueになる、＝の後に数字を入力すると自動でfalseに戻る
  lastOperation = signal('');
  //['']は空文字、何も入っていないから、最後に入力した演算と数字を記憶する便利なアイテム
  firstNumber = signal('');


  onKey(val: string) {
    this.isInitial.set(false);
    const current = this.displayValue();
    //初期値やエラー、オーバーフローが出現しているとき
    const isReset = ['Error', 'Overflow', 'Infinity', 'NaN'].includes(current);

    // 記号が押されたら、画面は変えずに「上書き待機」にする
    if (['+', '-', '×', '÷'].includes(val)) {
      if(this.firstNumber() !== '' && this.lastOperation() !== '' && !this.isResult()){
        this.onEqual();
      }
       this.firstNumber.set(this.displayValue().replace(/,/g, ''));
       // 1. どの記号が押されたか、計算用の箱に保存する（＝のため）
       this.lastOperation.set(val); 
       // 2. 次の数字で画面を消すためにフラグを立てる
       this.isResult.set(true);
       // 3. 画面は更新せずに、ここで帰る！
       return; 
      }

    if(isReset||this.isResult()) {
      this.isResult.set(false);
      this.displayValue.set(val === '.' ? '0.' : val);
      return;
    }

    const lastMark = Math.max(
      current.lastIndexOf('+'), current.lastIndexOf('-'),
      current.lastIndexOf('×'), current.lastIndexOf('÷')
    );
    const currentNum = current.slice(lastMark + 1);

    if(val >= '0' && val <= '9') {
      if(currentNum.includes('.')) {
        const decimalPart = currentNum.split('.')[1];
        if(decimalPart.length >= 8) return;
      }
      else{
        if(currentNum.length >= 10) return;
      }
    }

    // ドットの二重打ち禁止
    if (val === '.' && currentNum.includes('.')) return;

    // マイナスゼロ防止
    if (current === '-' && val === '0') {
      this.displayValue.set('0');
      return;
    }
　　//先頭の０対策
    if (current === '0' && val !== '.') {
      this.displayValue.set(val);
      return;
    }

   // ⑥【最終更新：文字をくっつける】
  this.displayValue.set(current + val);
} 

  // C（クリア）を押したときも、初期値に戻るよ
  onClear() {
    this.displayValue.set('0');
    this.firstNumber.set('');
    this.lastOperation.set('');
    this.isResult.set(false);
    this.isInitial.set(true);
  }


  // 平方根（√）の計算をしているよ
 onRoot() {
  const current = this.displayValue();//currentは画面の名前
  if (current === '0') {
    return; // 初期値のときは何もしないで戻る
  }
  const num = parseFloat(current.replace(/,/g, '')); // 文字を数字に変換する
  // マイナスのルートは計算できないからエラーの文字を出す
  if (num < 0) {
    this.displayValue.set('Error');
  } else {
    const result = Math.sqrt(num); // Math.sqrtを使うとルートの計算ができるらしい
    const rounded = parseFloat(result.toFixed(8)); // 小数が長すぎるとはみ出るから8桁で切る、小数点以下8桁に四捨五入しているよ、あとは仕様に従っている
    this.displayValue.set(rounded.toString()); // はい、画面に表示
    this.isResult.set(true);
  }
 }


 // CE（最後に入力した数字だけ消す）ボタンを押した時
 onCE() {
  const current = this.displayValue();//currentは画面の名前
  if (current === '0') {
    return; // 初期値なら何もしないで戻る、王道だね、何回もお世話になっている
  }

  // lastIndexOfを使うと、一番後ろにある記号の場所を見つけることができる
  //10+20-30×40÷50 の場合、+の場所は2、-の場所は5、×の場所は8、÷の場所は11になる(0から数える)
  // 見つからないときは -1 が返ってくる→のちのif文で使う
  const plusMark = current.lastIndexOf('+');
  const minusMark = current.lastIndexOf('-');
  const timesMark = current.lastIndexOf('×');
  const divideMark = current.lastIndexOf('÷');

  //10+20-30×40÷50 の場合、plusMarkは2、minusMarkは5、timesMarkは8、divideMarkは11になる
 //一度plusMarkを初期値に設定(lastMark=2)しておく
 //次にminusMarkとtimesMarkとdivideMarkを比較して、大きい方をlastMarkに更新する
  let lastMark = plusMark; //plusMarkを初期値に設定(lastMark=2)
    if (minusMark > lastMark) lastMark = minusMark;//もし、minusMark(6)がlastMarkより大きかったら、lastMarkをminusMarkに更新(lastMark=6)
    if (timesMark > lastMark) lastMark = timesMark;//もし、timesMark(7)がlastMarkより大きかったら、lastMarkをtimesMarkに更新(lastMark=7)
    if (divideMark > lastMark) lastMark = divideMark;//もし、divideMark(11)がlastMarkより大きかったら、lastMarkをdivideMarkに更新(lastMark=11)

  let newValue = "";//後で使うために空っぽの箱を用意する

  // もし記号が一つもなかったら（-1だったら）newValueに値を設定して、空にする
  if (lastMark === -1) {
    newValue = '';//空にする,このあと使うために先に定義しておく
  } else {
    // 一番最後の記号のところまで、文字を切り取る（sliceを使う、SQLで+1似たようなのみたことある）
    // 10+20-30×40÷50 の場合、lastMarkは11になる
    // それを使って、currentの0からlastMark+1までの文字を切り取る
    // 10+20-30×40÷50 の場合、newValueには10+20-30×40÷50の0から11までの文字が入る
    //10+20-30×40÷50の0から11までの文字が入る→10+20-30×40÷=newvalue
    newValue = current.slice(0, lastMark + 1); //これでnewValueには10+20-30×40÷50の0から11までの文字が入る→10+20-30×40÷=newvalue
  }
  //もしnewValueが空っぽだったら、初期値に戻す
  if (newValue === '') {
    this.displayValue.set('0');
  } else {
    this.displayValue.set(newValue);//もしnewValueが空っぽじゃなかったら、newValue(10+20-30×40÷)を表示する
  }
}


 //=の計算について
 //注意点（演算の優先順位）：×と÷は+と-よりも先に計算される
 //画面の文字Taketaka10152をcurrentに覚えさせる、この決めた初期値のままであれば、returnする
 //つまり、何も数字が打たれていない場合は  、何も計算されないでTaketaka10152が表示される
 //この初期値の文章は何回か触れているから、違和感が内容に早く自分の中にインプットしたい
 onEqual() {
  
  let current = this.displayValue().replace(/,/g, '');//currentは画面の名前,カンマを削除する
  //初期値なら何もしないで戻る
  //ボタン連打ルールを追加する（ここに追加しないと、答えが出た後に元の式が消えてしまうから）
  if (this.firstNumber && this.firstNumber() !== '') {
    // 例： first(10) + op(+) + current(5) = "10+5"
    current = this.firstNumber() + this.lastOperation() + current;
    
    this.firstNumber.set(''); // 計算に使ったので箱を空にする
    this.isResult.set(false); // 連打モードと間違われないように一旦フラグを折る
  }
  
  const lastChar = current.slice(-1);
  const isOperator = ['+', '-', '×', '÷'].includes(lastChar);

  if(isOperator){
    const textWithoutLastMark = current.slice(0,-1);
    const secondLastMark = Math.max(
      textWithoutLastMark.lastIndexOf('+'),
      textWithoutLastMark.lastIndexOf('-'),
      textWithoutLastMark.lastIndexOf('×'),
      textWithoutLastMark.lastIndexOf('÷')
    );
    let lastNum = "";
    if(secondLastMark !== -1){
      lastNum = textWithoutLastMark.slice(secondLastMark + 1);
    } else {
      lastNum = textWithoutLastMark;
     
    }
    current = current + lastNum;
  }
    
  
　//要改善

  if (this.isResult()) {//1-1//1-1がTrue→Aげ、False→Dへ
    //isRsult()の()の中身が空欄なのは、今のIsResult関数の中身を聞いている状態だから。
    //今の状態はどう？ってアクセスしている状態→True：計算が終わっている状態、False：計算過程の状態

    // パターンA：すでに答えが出ている状態で「＝」が押された（連打モード）
    const savedOp = this.lastOperation(); //Trueなら発動//A//例は＋５とか
    
    if (savedOp !== '') {//1-2//!==''→空文字じゃないならTrueつまり＋５とかあればTrue
      current = current + savedOp; //答えに記憶した記号と数字をくっつける//B
    } else {
      return; //C
    }
  } else {//D
    // パターンB：初めて「＝」が押された（通常計算モード）
    // 一番うしろの記号を探す
    const lastMark = Math.max(
      current.lastIndexOf('+'),
      current.lastIndexOf('-'),
      current.lastIndexOf('×'),
      current.lastIndexOf('÷')
    );

    // 記号が見つかった場合
    if (lastMark !== -1) {//==-1だと何も見つからない合図、!==-1だと何か見つかった合図
   　//!==-1ではないよね？→見つかったんだよね？→見つかったらTrue
      const savedStr = current.slice(lastMark);// 最後の記号の位置から一番最後までを切り取って記憶箱にしまう（例：+10）
      this.lastOperation.set(savedStr); 
    } else {
      this.lastOperation.set(''); // 記号がなければ箱を空にする
    }
  }

  //ここまで追加
  try {
    //画面に10+20-30×40÷50 と打った場合、sには10+20-30*40/50 が入る
    let s = current.replace(/×/g, '*').replace(/÷/g, '/');//×と÷を*と/に変換する→10+20-30×40÷50 → 10+20-30*40/50
 //この時点でs=10+20-30*40/50
 //constは書き換えられないが、letは書き換えることが出来る
 //constは定数、letは変数のイメージ
    let tokens: string[] = [];//文字を入れるための箱を用意する
    let newvalue = "";

    for (let i = 0; i < s.length; i++) { //s=10+20-30*40/50を最初から最後まで１文字ずつチェック
      let char = s[i];
      //i=0,1,2,.....,13, s[0]=1,s[1]=0,s[2]=+,s[3]=2,s[4]=0,s[5]=-,s[6]=3,s[7]=0,.....s[13]=0
      if (['+','*','/'].includes(char) || (char === '-' && newvalue !== '')) {
        //||はorの意味、もしs[i]=+or-or*or/ならば、char=1,0,+と続くことになる
        //上から処理していない、下から処理して時期が来たら(+,-などが来たら)tokensにnewvalueとcharが入る
        //初手で-が来ると、処理２でnewvalueの”空文字がtokensに入る”→次にcharに入っている-がtokensに入る
        //つまり、tokenの中には、["", "-"]という配列が入るということ

        tokens.push(newvalue);//処理２（newvalueをtokensに追加する）
        tokens.push(char);//処理３（+,-などが来たら、charをtokensに追加する）
        newvalue = ""; 
      }else{
        newvalue += char;
      }

    }
    tokens.push(newvalue);

    // かけ算・わり算を先に計算
    let afterFirstCalc: string[] = [];
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i] === '*' || tokens[i] === '/') {
        let left = parseFloat(afterFirstCalc.pop()!);
        let right = parseFloat(tokens[i + 1]);
        afterFirstCalc.push((tokens[i] === '*' ? left * right : left / right).toString());
        i++;
      } else {
        afterFirstCalc.push(tokens[i]);
      }
    }

    // たし算・ひき算を計算
    let finalResult = parseFloat(afterFirstCalc[0]);
    for (let i = 1; i < afterFirstCalc.length; i += 2) {
      let operator = afterFirstCalc[i];
      let nextNum = parseFloat(afterFirstCalc[i + 1]);
      if (operator === '+') { finalResult += nextNum; }
      else if (operator === '-') { finalResult -= nextNum; }
    }

    // 結果の表示処理
    let rounded = parseFloat(finalResult.toFixed(8));
    if (!isFinite(rounded)) {
      this.displayValue.set('Error');
    } else {
      let displayStr = rounded.toLocaleString('en-US', { maximumFractionDigits: 8, useGrouping: true });
      if (displayStr.replace(/,/g, '').split('.')[0].length > 10) {
        this.displayValue.set('Overflow');
      } else {
        this.displayValue.set(displayStr);
      }
    }
  } catch (e) {
    this.displayValue.set('Error');
  }

  this.isResult.set(true);
}

  // 正負反転（+/-）の計算をしていきます、反転術式だとおもっている
  onPlusMinusSign() {
    if(this.isResult()){
      this.displayValue.set('-');
      this.isResult.set(false);
      this.isInitial.set(false);
      return;
    }

    let current = this.displayValue().replace(/,/g, '');//カンマを削除する
    if (current === '0') return;//初期値は何もしない

    const lastMark = Math.max(
      current.lastIndexOf('+'), current.lastIndexOf('-'),
      current.lastIndexOf('×'), current.lastIndexOf('÷')//lastMarkは最後の演算子
    );
    if(lastMark === -1){//演算子がない場合
    // 数値に変換して -1 を掛けるよ、ここで反転術式
    const num = parseFloat(current);
    this.displayValue.set((num * -1).toString());

      return;
    }
   const charbeforeMark = current[lastMark - 1];//lastMarkの前の文字を取得（10+-20なら、lastMarkは-,lastMark-1は+）
   const isOperator = ['+', '-', '×', '÷'].includes(charbeforeMark);//lastMarkの前の文字が演算子かどうかを判断→演算子ならtrue,演算子でなければfalse
   const isNegativeSign = lastMark === 0 || isOperator;//lastMark===0:演算子が一番前にある, ||isOperator:演算子のすぐ隣の演算子も演算子である
   if(isNegativeSign){
    const prefix = current.slice(0,lastMark);//0番目の文字から最後の演算子の手前までを切り抜き、これをprefixに入れる
    const suffix = current.slice(lastMark + 1);//最後の演算子の後ろの文字から最後の文字まで切り抜き
    this.displayValue.set(prefix + suffix);//画面を書き換える
    ;
   }else{
    const prefix = current.slice(0,lastMark + 1);//0番目の文字から最後の演算子の手前までを切り抜き、これをprefixに入れる
    const suffix = current.slice(lastMark + 1);//最後の演算子の後ろの文字から最後の文字まで切り抜き
    this.displayValue.set(prefix + '-' + suffix);//-を追加して、画面を書き換える
    ;

   }
    const lastNum = current.slice(lastMark + 1);
    if(lastNum.includes('.')) return;
  
  }

  // 割合（%）の計算をしていきます
  onspilitsign() {
    const currentStr = this.displayValue().replace(/,/g, '');
    if (currentStr === '0') return;
  
    const currentNum = parseFloat(currentStr); // 今画面に出ている数字
    const baseStr = this.firstNumber();         // 裏に保存した1つ目の数字
    const op = this.lastOperation();           // 裏に保存した記号
  
    // 「＋」などを押した直後（isResultがTrue）なら、％を無視して終了！
    // これで「1 ＋ ％」が 0.01 になるバグを完全に封鎖します。
    if (this.isResult()) {
      return;
    }
  
    // --- ここから計算ロジック ---
  
    // 【パターンA：単なる％計算】 (例：100 → ％ を押して 1 にする)
    // 裏に数字や記号がない場合は、単純に100で割るだけ
    if (baseStr === '' || op === '') {
      this.displayValue.set('0');
      this.isResult.set(true);
      return;
    }
  
    // 【パターンB：割増し・割引・割合計算】 (例：500 ＋ 10 ％)
    const base = parseFloat(baseStr);
    let percentValue: number;
  
    if (op === '+' || op === '-') {
      // 【割増・割引】 500の10%は「50」だと計算する
      percentValue = base * (currentNum / 100);
    } else {
      // 【乗算・除算】 10%は「0.1」だと計算する
      percentValue = currentNum / 100;
    }
  
    // 計算した％の値を画面にセットする（例：500＋ のあとなら「50」と出す）
    this.displayValue.set(parseFloat(percentValue.toFixed(8)).toString());
  
    // 最後に「＝」ボタンを自動で押して、最終結果（550など）を出す！
    this.onEqual();
  }
 
}



