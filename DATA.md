# 010 香港交通沙盤

## 自選地圖　／　由住處附近到學校

打開離線版 `index.html#Map`，或選擇「自選地圖」。先選 A 的屋邨、車站或公共地標，再選 B 的學校。可以按地圖落釘、拖動圖釘、對調起終點，或從「自選兩點」開始。方向鍵移動地圖，﹢、﹣縮放，Enter 選中心點，Home 顯示全程。搜尋可用繁體中文和英文。校址和屋苑的標記是代表點，未核實校門位置。可在地圖把圖釘移到熟悉的公共路口。

**先猜，再用數據解釋。** 彩虹邨往九龍塘官立小學，星期一 07:30 出發，一名小童，步速每小時 4 公里，其他設定不變。按「同時出發」看哪一組仍在候車，再按「行程詳情」找出差距。限額 5 元、08:00 前到校時，學生應該怎樣選？

| 本版估算 | 到達 | 全程 | 全組費用 |
|---|---|---:|---:|
| 私家車經龍翔道 | 07:46 | 16 分鐘 | 7 元 |
| 港鐵觀塘綫 | 07:52 | 22 分鐘 | 3.2 元 |
| 巴士 E22 | 08:05 | 35 分鐘 | 9.3 元 |
| 小巴 46 轉 25M | 08:05 | 35 分鐘 | 15.7 元 |
| 巴士 22 | 08:14 | 44 分鐘 | 3.2 元 |
| 巴士 10 | 08:14 | 44 分鐘 | 2.8 元 |
| 步行 | 08:36 | 66 分鐘 | 0 元 |

**再換一個條件。** 按「比較時段及實測」，打開「上課鈴響前能到校嗎？」改為 3 元。07:15 出發，巴士 10 的估算到達時間為 07:59。這個答案只在列出的三個出發時間和候選路線內成立。請學生找出可有多少延誤，再思考趕上課時會否採用這條路線。

**為甚麼不是每次都能準時？** 假設班距固定為 20 分鐘，巴士 10 剛好到站、等候半個班距和剛好錯過的估算到達時間分別為 08:04、08:14 和 08:24。這只是單一變量實驗。請學生嘗試預留 5 分鐘，重新判斷 07:15 出發的方案。在「其他直達路線」搜尋熟悉的路線號碼，可以把一條未列入精選的路線加入比較。換一天或改動時間後會重新計算班次及票價。

**輕鐵和港鐵巴士。** 用 `index.html?schoolCase=21#Map` 開啟屯門站至屯門官立中學的示例，預設為上課日 07:30、持有效學生身分個人八達通。比較 K58 與 506P 的等候、步程和車費。把出發時間改為 07:31，為甚麼只遲一分鐘出發，結果可能相差超過十分鐘？屯門碼頭的開出時間與屯門站的估算到站時間不同。示例使用公開車站和學校的位置。另可自行選點。老師派題及備課連結照原課題開啟。

**保護學生。** 請以附近公共地標代替住址。裝置不要求定位。地圖資料隨程式提供，搜尋和試算都在裝置上處理，不會向第三方發送選點。下載的個人工作檔包括方格座標及可能識別地點的索引，只給自己重開。分享請使用不含地名和座標的比較表或實測 CSV。學生自行輸入的答案亦應避免透露地址。外出實測須由成人陪同，停定後記錄。可直接留在課室以假設數字討論。

### 資料和估算界線

| 範圍 | 資料來源及用途 |
|---|---|
| 地圖 | [規劃署土地用途](https://data.gov.hk/en-data/dataset/hk-pland-pland1-land-utilization-in-hong-kong-raster-grid)、[地政總署地名](https://data.gov.hk/en-data/dataset/hk-landsd-openmap-landsd-geographic-name/)、[建築物](https://data.gov.hk/en-data/dataset/hk-landsd-openmap-landsd-building)、[地點搜尋](https://p2static.csdi.gov.hk/csdi-webpage/apidoc/LocationSearchAPI)。用香港 1980 方格網繪製簡化海岸、綠地、樓宇和街道。2,330 個地區及自然地名、21,294 個樓宇及群組名稱、27 個補充地標。座標搜尋僅在製作時查詢固定的公共地標及車站。 |
| 起點和終點 | [房委會屋邨和屋苑](https://data.gov.hk/en-data/dataset/hk-housing-eslocator-eslocator) 490 項。[教育局學校位置](https://data.gov.hk/en-data/dataset/hk-edb-schinfo-school-location-and-information) 3,042 筆校址紀錄，包含幼稚園、分校、不同學部及共用校址，並非獨立學校數目。搜尋為本身的離線索引，沒有完整門牌資料。 |
| 步行 | [地政總署三維行人道路網](https://data.gov.hk/en-data/dataset/hk-landsd-openmap-3d-pedestrian-network)。取約 9,153 公里路段，保留不同高度路口和方向，計算路段長度、步速及過路燈時間。其中 17,061 段設有可讀取的時限。為避免去程或回程搜尋誤用閉門通道，僅在開放時間涵蓋整個五小時搜尋時段時採用這些通道，因此可能略去可用捷徑。全程步行最多 12 公里。到站步行每端通常限 1.65 公里，疏落地區沒有合適公共交通時可擴至 2.25 公里。起終點接駁屬近似估算，不能確認閘門開放、過路安全、無障礙設施和實際出入口。 |
| 公共交通 | [運輸署班次及票價](https://data.gov.hk/en-data/dataset/hk-td-tis_11-pt-headway-en)、[路線圖形](https://data.gov.hk/en-data/dataset/hk-td-tis_23-routes-fares-geojson)。3,522 組路線方向及服務模式中，2,070 組有配對線形。其餘主要依站序連線，並以虛線提示。巴士、小巴、渡輪、電車按站序、班次、停站限制及站對票價試算。支援直達、一次地面轉乘或兩端接駁港鐵。10,066 筆站點及出入口中，10,009 筆接上行人網絡。96,188 條有方向的站間步行接駁，通常限 265 米，涉及鐵路或碼頭為 480 米，鐵路與渡輪間最多 990 米。 |
| 時間 | 採用覆蓋 2026 年 12 月 7 至 13 日的服務資料，出發時間 06:00 至 20:00。中途站按分段距離分配車程，以定時開車或半班距估計候車。略去基準等候逾 40 分鐘的班次，渡輪放寬至 75 分鐘。初步候選和轉乘數量有限，略去超過 300 分鐘的行程。只對列出的路線排序。平日與週末、候車、額外塞車等可以分開改動。 |
| 港鐵 | [港鐵路綫與車費](https://data.gov.hk/en-data/dataset/mtr-data-routes-fares-barrier-free-facilities)。93 站、557 個出入口，站間用虛線，按[不同時段和支綫的班次](https://www.mtr.com.hk/en/customer/services/train_service_index.html)估算候車。班距範圍取中點，繁忙時段界線為教學假設。按步速估算車站和轉綫步程，從指定站出發不重複計算出站再入站。未涵蓋機場快綫和部分口岸。 |
| 輕鐵 | 68 站、11 條常規路綫及 4,624 組站對票價。採用[首班車時間與班距](https://www.mtr.com.hk/en/customer/services/schedule_index.html)推算中途站，缺值以反方向或距離估算。只提供直達輕鐵。上課日另有 [506P](https://www.mtr.com.hk/archive/corporate/en/press_release/PR-23-057-C.pdf#page=7) 由屯門碼頭於 07:20 和 07:35 開出。星期一至五視為上課日，未有假期日曆。只有選定[四個轉車站](https://www.mtr.com.hk/ch/customer/services/lt_bus_index.html)的車站中心點才估算站內連接，取兩站中心距離的 1.15 倍，最少 90 米。未計升降機輪候時間。 |
| 車費 | 港元。全組使用同一票種。港鐵、輕鐵及[新界西北港鐵巴士](https://www.mtr.com.hk/archive/ch/pdf/fare/mtr-bus-ticket-fare.pdf)按成人、4 至 11 歲付費小童或獲批學生身分八達通計算。例如 K58 的成人費為 5.1 元，小童及合資格學生各付 2.2 元。K12 等港鐵接駁巴士的學生仍付成人價。另計[香港仔至鴨脷洲 S1 街渡](https://www.td.gov.hk/tc/transport_in_hong_kong/public_transport/ferries/kaito_services_map/service_details/)的小童價 1.5 元。學生票種在其他交通工具暫按成人價。主要專營巴士小童價按半價向上取至一角。另參照[天星小輪](https://www.starferry.com.hk/tc/service)與[香港電車](https://www.hktramways.com/tc/schedules-fares)。其他未取得優惠的服務採表列票價。未計轉乘優惠、月票和特別節日。 |
| 私家車 | [運輸署道路網](https://data.gov.hk/en-data/dataset/hk-td-tis_15-road-network-v2)及[主要道路歷史車速](https://data.gov.hk/en-data/dataset/hk-td-sm_4-traffic-data-strategic-major-roads)。36,650 筆道路紀錄，5,779 組轉向限制，4,204 筆配對車速序列，10 組收費表。按同星期、相近時段的 15 分鐘車速中位數估計。缺值時按道路分類及車速限制推算，部分路口另加等燈時間。按估計過隧時間收費。以全組一車計，預設每公里 1.8 元，無泊車費預留 2 分鐘上落客，有泊車費預留 5 分鐘。未計折舊、回程和即時封路。 |
| 實測 | 表列總時間向上取整至分鐘，各段另行顯示。三個時段的最快方案可能不同，平均值、中位數及極差按各次的估算全程計算。最多可存 30 次實測，誤差是實測與估算分鐘差的絕對值再取平均。改動選點會先確認是否清除該程的實測紀錄。 |

地圖只供學習與估算，不提供即時導航。沿路顏色、虛線、估算步行接駁和路線結果都不能證明該路可安全通行。上游資料更新時間不同，沒有找到路線亦不能證明現實中無法到達。

### Morning travel exercise

Use a public landmark, never a home address. Choose a school, set the budget, bell time and buffer, then compare three departures. Pick a service from **More direct routes** to include it in the map, time experiment and work file. Only a regular single service with a half-interval estimate offers the three waiting scenarios. For example, `?schoolCase=21#Map` opens a worked case comparing K58 and Light Rail 506P on a school morning. Staff can use 26 fixed public case IDs. No location data is accepted in that parameter. Local files retain the two map pins. A classroom worksheet omits the pin values.

The base service week is 7–13 December 2026. The model assumes a normal school week. Rail intervals, intermediate stop times, station walks, access, transfer time, traffic and even the school entrance are estimates. Conditional discounts, pass products and holidays are excluded. Distinguish a child (4–11 for the exercise) from an eligible Student Status Octopus holder. Northwest MTR buses use their own concessions. Fixed examples and comparisons with a route planner are for discussion, never for real-time directions or safety decisions.

## 原有三個指定情境

學生由一個可驗證的猜想開始。開啟「過海」，選「最快」，再選小輪。出發後可以拖動時間軸，在同一分鐘看看各組正等候、乘車還是泊車。點按某一路線可檢查每段時間和費用。三個挑戰均在香港 1980 方格網上繪圖。重播會按地理線位及各段估算時間顯示進度，等候、上落船、進站和泊車時圖示停下。航程與接駁線只作示意。地圖已經簡化，請勿用於導航。路網層另列模型採用的距離。

### 三次試教

| 情境 | 可以先問甚麼 | 怎樣核對 |
|---|---|---|
| 過海，趕到碼頭 | 灣仔至尖沙咀只需航行八分鐘，為甚麼還要預留二十分鐘？ | 預設星期日 09:00，半班距 10、上落船 2、航行 8 分鐘。改為再等 10 分鐘，總計 30 分鐘。這一局紅隧私家車約 22 分鐘，小輪仍較便宜。 |
| 上街，自己的步速 | 步行免費，能比搭車早到嗎？ | 在平地量出 20 米，一人照常步行，一人在原地計時。記錄三次，按步速鍵套用。先預測到佐敦，再換成旺角。解釋距離和候車時間怎樣改變結果。 |
| 三隧，兩個集合地點 | 西隧的時間牌顯示 11 分鐘，紅隧顯示 15 分鐘。先到維園的一定是西隧嗎？ | 選 12 月 11 日 17:30 由九龍醫院附近出發。西隧全程約 34.2 分鐘，紅隧約 24.3 分鐘。只改終點為中環碼頭，重算並比較出口後的路程。 |

這些是本版例子的計算結果。請先讓學生猜，再提供數字。低年級只需選擇、重播、描述。高小可延伸至[數學課程 6M4 速率及 6D1 平均數](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/ma/curr/pmc2017_tc.pdf#page=91)。中位數、極差和倒推準時出發的時間可供進階探究。

### 指定情境採用的公開資料

| 來源 | 資料和處理 |
|---|---|
| [運輸署時間牌定義](https://www.td.gov.hk/tc/transport_in_hong_kong/its/its_achievements/journey_time_indication_system_/index.html) · [規格](https://static.data.gov.hk/td/journey-time-indicators-v2/dataspec/dataspec_jtis_en.pdf) · [歷史 API](https://data.gov.hk/en/help/api-spec) | 牌面是由該路牌前往各條隧道出口的估計時間。選用 2026 年 12 月 7 至 13 日香港時間，每天 07:00 至 20:00 每五分鐘對應一筆，保留最接近的採樣分鐘，容許相差三分鐘。只讀數值型旅程，忽略關閉及擠塞圖示。共 1,099 組時間，11 個路牌與隧道配對共 12,089 個數值。應用用到 H1、K03、K08 的八個配對。H5 三個配對只供核對。 |
| [道路網絡](https://data.gov.hk/en-data/dataset/hk-td-tis_15-road-network-v2) | 用 CENTERLINE、TURN 和 INTERSECTION 建立有方向的圖。指定過海隧道，保留部分私家車轉向限制，以路段長度選徑，按實際節點判斷相交。H1 往尖沙咀兩路，K03 和 K08 各經三隧往三個終點，合計 20 條，另有灣仔碼頭往 H1 的接駁。路口、隧道分界與地標採附近道路錨點。圖上線條經簡化，比例用香港 1980 方格網。分時轉向限制保守處理，沒有逐一核對實際駕駛條件。 |
| [三維行人道路網](https://data.gov.hk/en-data/dataset/hk-landsd-openmap-3d-pedestrian-network) | 兩個指定範圍，篩選可用、無指定開放時段的連接，保留高度和方向。由附近節點計算 11 段路程。不能保證每個天橋出口、站內步程或無障礙路線。 |
| [渡輪](https://www.td.gov.hk/tc/transport_in_hong_kong/public_transport/ferries/service_details/#i05) | 灣仔往尖沙咀。航程約八分鐘。成人平日 5 元、週末 6.5 元，小童分別為 2.9 元及 3.9 元。星期六採用星期一至六的班距和週末票價。星期日晚間的 10 至 14 分鐘班距取 12 分鐘。 |
| [公共交通班次及票價](https://data.gov.hk/en-data/dataset/hk-td-tis_11-pt-headway-en) · [九巴](https://www.kmb.hk/storage/friend_note.html) · [港鐵](https://data.gov.hk/en-data/dataset/mtr-data-routes-fares-barrier-free-facilities) | 九巴 1 號由碼頭出發，例子中成人 6.7 元，小童半價不足一角作一角計，即 3.4 元。港鐵取成人及小童八達通欄。為比較各交通工具，例子一律使用 4 至 11 歲小童。未計長者、月票及其他優惠。 |
| [三隧分時收費](https://www.td.gov.hk/tc/transport_in_hong_kong/tunnels_and_bridges_n/tvt/index_t.html) | 取私家車一欄的完整分鐘表。指定星期中的星期日用假日表，星期六隧道收費用非假日表。採用這一週可重現的費率情境，並非其他日期的報價。 |

原始資料權利分屬香港特別行政區政府及各營運者。試題與教學假設由 DD365 編製。本作沒有政府或營運者的認可或保證。使用前可核對[開放資料使用條款](https://data.gov.hk/tc/terms-and-conditions)。不同資料集合的更新時間不盡相同，表列期間指路牌樣本。

## 可以質疑的假設

- 步行時間以米數乘 3.6 再除以每小時公里數得出秒數，另加等燈。上街步行三條路假設分別等燈 3、6、9 次。步速實驗可選 10、20、30 或 50 米，只合併相同距離的量度。以中位時間推算步速，套用範圍每小時 2 至 7 公里，取至一位小數。極端值保留作討論。請只在校內平坦空間量度，毋須到道路實驗。
- 候船、候車估算採用半班距，加上自訂額外等候。上落船共用 2 分鐘。港鐵進出站預留 4 分鐘，過海經紅磡轉車假設車程連轉乘 9 分鐘。荃灣綫三段假設 2、4、6 分鐘，九巴三段假設 7、13、19 分鐘。留意這些不是實際到站紀錄。
- 時間牌之外的行車路段以每小時 30 公里推算，另加每個燈位的平均等候。道路倍率同時作用於接駁、路牌讀數及巴士車程。首段接駁會推遲讀取路牌的時刻。通過收費點的時刻假設在路牌路段時間的 65% 處，取所在分鐘。接近收費變更時須把這一步當作不確定因素。
- 私家車全組費用為隧道費、實際路線長度乘自訂每公里成本及泊車費之和。預設每公里 1.8 元、泊車 12 元、找位及步行 5 分鐘。沒有計入購車、保險、折舊或臨時改道。同一輛車只付一次。公共交通則先分成人、小童計算，再相加。
- 「最快」及「最省錢」以未格式化的路線結果比較。限額模式先剔除超支路線，保留並列或全部超額結果。「趕得及嗎」逐一檢查五分鐘格點，以免假設早出門就必然較快。達標日數描述樣本週，不能推算全年準時概率。
- 15 組情境各有 A、B 兩輪。固定其餘輸入，改動一個條件。有些答案會翻轉，有些不會。可選十組起訖配對，無法搜尋任意地址。這是課堂模型，不能用作導航。

## 實測和開放介面

實測簿按起點、終點、交通方式及時段比較，與時間牌估算分列。上限為每個活動 80 筆行程和 24 筆步速量度，預測記錄保留最近 30 局。可下載課堂報告、七天資料、實測和步速 CSV。關閉分頁前請下載和核對作品。

指定案例離線可用，不需要 Google Maps、付費模型或定位權限。按「資料 → 讀取最新路牌」才直接讀取[政府公開 XML](https://resource.data.one.gov.hk/td/jss/Journeytimev2.xml)。這是普通網絡請求，不附學生輸入、身份、定位或作品。讀數附採樣時間，獨立顯示。離線或連線失效可沿用樣本。若日後加入任意地址、多段實時轉乘及路況，才需重新比較資料授權、維護成本及[商用路線服務](https://developers.google.com/maps/documentation/routes/usage-and-billing)。

## 重現數據

整套源碼的 research 內有建模程式，學生端毋須執行。先使用新的暫存資料夾。需要 Python 3.9 或以上、pypdf 6 及 curl。官方原始檔不在交付包中，日後下載版本可能有別。下列指令將 ROOT 指向源碼根目錄。

```sh
ROOT="$PWD"
CACHE="$(mktemp -d)"
cd "$CACHE"
python3 "$ROOT/research/fetch.py" --fetch
python3 "$ROOT/research/irn_cache.py"
python3 "$ROOT/research/fetch.py" --audit
python3 "$ROOT/research/build-transport.py" --verify
python3 "$ROOT/research/build-roads.py" --verify
```

核對使用 21 個輸入檔雜湊及三個道路檔的來源紀錄，同時比較重新計算的實際路段和檔案。公開資料若已更新，請保留舊版，先核對差異、手動擷取的渡輪班次和票價、轉向及站點，再決定是否於新分支採用兩支建模程式的 `--write` 選項。重跑 `node checks/logic.mjs`、情境、票價和列印測試。
