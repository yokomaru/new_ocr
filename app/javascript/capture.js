(()=> {
  const width = 320; //入力値に関わらず画像を320ピクセルに
  let height = 0; // 画像の出力の高さはqidthとアスペクト比が指定された場合に計算

  let streaming = false; //現在アクティブな動画ストリームが実行されているか

  let video = null; // ページの読み込み後にvideo要素への参照
  let canvas = null; // ページ読み込み終了後canvas要素への参照
  let photo = null; // img要素への参照
  let startbutton = null; //キャプチャ用 button要素編参照

  function startup() {
    console.log("startup called");

    video = document.getElementById('video');
    canvas = document.getElementById('canvas');
    photo = document.getElementById('photo');
    startbutton = document.getElementById('startbutton');

  // メディアストリームの取得
  navigator.mediaDevices
    // 音声なしの映像ストリームをリクエスト　プロミスを返す
    .getUserMedia({video: {facingMode: "environment"}, audio:false, })
    // video要素にリンクしplay
    .then((stream) => {
      video.srcObject = stream;
      video.play();
    })
    .catch((err) => {
      console.error(`An error occurred: ${err}`)
    })

    // コールバックは初回呼び出しのみ
    // 動画の実際のサイズ差に基づいて逆さを設定
    video.addEventListener(
      "canplay",
      (ev) => {
        if (!streaming) {
          height = (video.videoHeight / video.videoWidth) * width;
          video.setAttribute("width", width);
          video.setAttribute("height", height);
          canvas.setAttribute("width", width);
          canvas.setAttribute("height", height);
          streaming = true
        }
      },
      false,
    );

    // clickイベントではっか
    startbutton.addEventListener(
      "click",
      (ev) => {
        takepicture();
        ev.preventDefault();
      },
      false,
    )

    clearphoto();
  }

  function clearphoto(){
    const context = canvas.getContext("2d")
    context.fillStyle = "#AAA";
    // 塗りつぶし
    context.fillRect(0,0, canvas.width, canvas.height);

    const data = canvas.toDataURL("image/png");
    // キャプチャ静止画を表示
    photo.setAttribute("src", data);
  }

  // 動画フレームをキャプチャし→PNGファイルに変換してフレーム枠に表示する
  function takepicture() {
    const context = canvas.getContext("2d");
    // 有効な画像データがある場合drawimage
    if (width && height) {
      // canvas.width = width;
      // canvas.height = height;
      // context.drawImage(video, 0, 0, width, height);
      const videoRect = video.getBoundingClientRect();
      const frame = document.getElementById("crop-frame");
      const frameRect = frame.getBoundingClientRect();

      const scaleX = video.videoWidth / videoRect.width;
      const scaleY = video.videoHeight / videoRect.height;

      const sx = (frameRect.left - videoRect.left) * scaleX;
      const sy = (frameRect.top - videoRect.top) * scaleY;
      const sw = frameRect.width * scaleX;
      const sh = frameRect.height * scaleY;

      canvas.width = sw;
      canvas.height = sh;

      context.drawImage(
        video,
        sx, sy, sw, sh,
        0, 0, sw, sh
      );

      const data = canvas.toDataURL("image/png");
      photo.setAttribute("src", data);

      // 後でちゃんと見る
      canvas.toBlob((blob) => {
        const file = new File([blob], "capture.jpeg", {
          type: "image/jpeg"
        });
        console.log(file)

        const dt = new DataTransfer();
        console.log(dt)
        dt.items.add(file);

        const input = document.getElementById("image_image");
        console.log(input)
        input.files = dt.files;
      }, "image/jpeg", 0.95);

    } else {
      clearphoto();
    }
  }
    window.addEventListener("load", startup, false);

})();
