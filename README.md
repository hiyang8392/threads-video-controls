# Threads 電腦版影片播放器

### demo
![demo image1](https://i.meee.com.tw/3GA8HZZ.png)
![demo image2](https://i.meee.com.tw/mcySJsL.png)

### 說明
在 FB、IG、Threads 上，電腦版的播放器都是預設 100% 的音量且不給使用者自行調整播放器的音量大小，這樣每次看影片的時候都要自己調整電腦的音量太麻煩了，所以寫了一個 Chrome Extension 來控制播放器的音量大小。

做法是將 video 標籤加上 controls 屬性就可以將控制條打開，然後把指定的音量寫進去，並且把音量存在 storage 裡，就不用每次打開網頁都要重新設定。

因為 threads 會在 video 上蓋一層 div，是讓使用者點擊後就會放大為滿版，所以還要移除掉這層 div 就可以控制該播放器了，因為 video controls 本來就有全螢幕功能，所以也不會影響。

~~而且因為目前 threads 上的影片格式是 mp4，所以可以直接下載影片。~~
已經被更新成串流影音了哭了


#### version 1.3.0 新增自動打開劇透內容功能
因為防劇透功能被大量發文者氾濫使用，每次看文章都要一直去點那個劇透按鈕很煩，所以新增了自動展開圖片與文字功能

### 安裝及使用

https://chromewebstore.google.com/detail/ecjnecoekckohdliinndojalaakmkcld?utm_source=item-share-cb

1. 進入網址點擊 `加到 Chrome`
2. 在瀏覽器上的擴充功能，點選剛加入的 `Threads Video Controls`
3. 調整音量大小即可將 Threads 所有的影片音量調整為相同大小，或是直接在該文章影片的音量調整也可以同時調整所有影片的音量
4. 勾選 `自動打開劇透內容` 即可自動打開所有文章內的劇透內容

若遇到問題，例如影片播不出來或網頁讀不出東西，可能原因會是 Threads 有做改版更新，請直接移除該擴充功能即可。
