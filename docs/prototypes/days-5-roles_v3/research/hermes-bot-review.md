# Hermes bot · persona kit + review ngày 5

**Bot:** Hermes profile `frontend` (alias `frontend` → `hermes -p frontend`), model `claude-sonnet-5-5`.
**Ngày:** 2026-12-03. **Cách gọi:** `frontend chat --oneshot --query-file … --in /Users/thetrungdo/Downloads/banbe`.
**Prompt:** [hermes-personas-prompt.md](hermes-personas-prompt.md) (persona kit) và
[hermes-bot-prompt.md](hermes-bot-prompt.md) (review đầy đủ 5 cụm).

Lần chạy đầu trả về findings nhưng bỏ trống mục 1–3 (persona/brief/checklist). Lần hai, một prompt
ngắn hơn không đọc file, trả đủ persona kit dưới đây. Không dùng `hermes -z` mặc định: model
`upstage/solar-mini4:free` trả HTTP 404, còn bot chat của Hermes chạy Claude ở các profile.

## 1. Persona kit (nguyên văn, đã sửa ngắt dòng)

### 1. Personas (5)

1. **Linh, 24, first-time guest, iPhone (390 px)**
   - Goal: see if she can look around and reserve a seat before committing to an account.
   - Looks at first: the band, to see what she is allowed to do.
   - Failure she would report: "I tapped Giữ chỗ and got a sign-in wall with no warning."
   - Says: "Cho mình xem trước, đến lúc đặt chỗ thì mình mới đăng nhập."

2. **Minh, 31, returning member, booked twice**
   - Goal: find tonight's ticket and the QR, then check the refund line.
   - Looks at first: her ticket card, then whether the role band is in the way.
   - Failure: the band repeats "Bạn là thành viên" and pushes the ticket below the fold.
   - Says: "Mình chỉ cần vé của mình, đừng nhắc mình là ai nữa."

3. **Hạnh, 38, host of a 120-seat supper club**
   - Goal: check seats left, pending payments and who is on the team.
   - Looks at first: the four permission chips, to see what she can delegate.
   - Failure: a chip such as "Hoàn tiền" looks the same whether it is allowed or not.
   - Says: "Mình cần biết ngay ai được xác nhận thanh toán và ai chỉ được xem."

4. **Tú, 27, Finance team member on a door shift**
   - Goal: confirm payment proofs at the door with one hand, in a dim room.
   - Looks at first: whether Xác nhận thanh toán is enabled.
   - Failure: a tiny or low-contrast button, or a "blocked" state that gives no reason.
   - Says: "Nút này bị mờ, vậy mình thiếu quyền hay chưa có vé nào chờ?"

5. **Quân, 35, banbe admin**
   - Goal: audit a screen as another role without changing any data.
   - Looks at first: the role name, to confirm he is viewing the right layer.
   - Failure: the band reads the same for admin and member, so he can't tell which he is.
   - Says: "Mình phải biết chắc đang xem với vai nào trước khi bấm gì."

### 2. One role-band brief

**Must say**
- Kicker `Vai · <role>` in sentence case, then the role name in bold.
- One sentence of permission, written as what the person can do.
- One action: the outlined `Bảng quyền` button, 44 px tall.
- Host only: four permission chips. Each chip carries the word "Được" or "Chưa" and an icon.

**Must never look like**
- A pasted blockquote.
- A band with a left stripe (the old 3 px clay bar).
- Uppercase kicker text (the old `VAI · THÀNH VIÊN`).
- Duplicated role text, such as "Bạn là thành viên" under a band that already names the role.
- An underlined link in the bottom right corner.

**Placement**
- One shared component, rendered first in the content area, directly under the app bar.
- The same on all five clusters and the same markup on every screen.

**Wrapping**
- 390 px: two rows of 62–71 px. Row 1 holds the kicker and role name; row 2 holds the sentence and the button.
- 834 px: one row of about 63 px. Text on the left, button on the right.
- 1194 and 1440 px: the same one row, with content capped at the page's max width.
- Host chips wrap below the band at every width and never push the button off its row.

**Signalling permission without colour**
- Every state is a word plus an icon: "Được" with ✓, "Chưa" with a lock.
- A blocked control gets `aria-disabled="true"` and a visible reason sentence, e.g. "Cần quyền Tài chính".
- Border style differs by state: solid for allowed, dashed for blocked.
- Colour is only a reinforcement.

### 3. Twelve-point checklist

1. **Hierarchy.** The screen's main task is the largest element and the band's role name is visibly smaller than the page title. Fail if the band is the largest heading.
2. **Duplication.** The role name appears once in the band and nowhere else in the visible text. Fail if it appears twice.
3. **Alignment and grid.** The band's left edge matches the content column at 390, 834, 1194 and 1440. Fail if it is off by 1 px or more.
4. **Contrast.** Every text pair measures at least 4.5:1; the button outline at least 3:1. Fail if any pair is below.
5. **44 px targets.** The computed height and width of `Bảng quyền`, chips that act as buttons, and tab items are at least 44 px. Fail on any below.
6. **Text, not colour.** In grayscale, allowed and blocked states remain distinguishable by wording and icon. Fail if they look identical.
7. **Vietnamese tone.** Each sentence has one idea, uses "bạn", and has no " - " or " – " joining ideas. Fail on dash-separated chains.
8. **Empty and blocked states.** Every blocked control names its reason in text and the next step. Fail if it is only greyed out.
9. **Consistency across clusters.** The band's HTML is identical across the five pages, apart from role data. Fail if a cluster has its own variant.
10. **Keyboard and focus.** Tab reaches `Bảng quyền` in logical order, a 2 px focus ring is visible with at least 3:1 contrast, and Enter/Space opens it. Fail if focus is invisible or the order is wrong.
11. **Reduced motion.** `prefers-reduced-motion: reduce` removes every transition and animation on the band and the permissions sheet. Fail if anything moves.
12. **Overlap, print and long text.** A 60-character role name, 200% zoom and 320 px width cause no overlap or clipped text; print shows the band as plain text with the button hidden. Fail if anything clips.

## 2. Findings của bot và cách xử lý

| # | Bot finding | Đã làm | Trạng thái |
| --- | --- | --- | --- |
| 1 | `onboarding` band grid thua `roleband.css` vì file shared nạp sau; `.role-why` không có area | Scope `.bb-screen .ob-rolebar` (0,2,0), lưới 1 cột ở 390, 2 cột từ 700, 3 cột `id line why` từ 1194 | Đã sửa |
| 2 | Khối việc `.me-rol` vẫn là blockquote: sọc 3 px, kicker 10,5 px viết hoa, màu theo vai | Bỏ sọc; kicker 11 px chữ thường, màu muted; bỏ màu team/admin; bỏ sọc ở `.me-channels` | Đã sửa |
| 3 | Dải team/admin của discover lặp tên vai ngay dưới band | Đổi dòng đầu thành phạm vi: "Dự án Nhà Chung" / "Quản trị banbe"; bỏ sọc 3 px; check đổi sang hợp đồng mới | Đã sửa |
| 4 | Host band bolds the person, mọi cụm khác bolds the role | Host bold vai; tên người ở header và `aria-label` của avatar; giữ nút Đổi vai trong band | Đã sửa |
| 5 | Finance được mô tả ba kiểu, có chỗ nghe như Finance tự hoàn tiền | Me/discover: "hoàn tiền cần Host duyệt"; host giữ câu tương ứng | Đã sửa |
| 6 | Số buổi lệch: host 7 (discover) vs 4 (me); admin 9 vs 4 | Me ghi rõ "4 buổi sắp tới"; admin bỏ số tuyệt đối, chỉ "Toàn hệ thống" | Đã sửa |
| 7 | Câu vai là mảnh vụn nối bằng "·", còn "remove"/"check-in"/"lane" | Me/discover dùng dấu chấm phẩy; me bỏ "remove" khỏi câu dải, tile và mô tả (đổi thành "gỡ"), check-in → quét cổng; sheet quyền vẫn dùng "Remove" như tên quyền | Đã sửa một phần |
| 8 | Event ribbon trộn trạng thái vé và quyền, 10 chỗ cho host 120 chỗ | Không sửa: dữ liệu prototype là supper club 10 chỗ; persona 120 chỗ chỉ là lăng kính | Giữ nguyên có lý do |
| 9 | `Hoàn tác` là link 12 px gạch chân, vùng chạm hẹp | Pill 44 px, min-width 64, viền 1 px, focus ring | Đã sửa |
| 10 | Không có `overflow-wrap`/print | Thêm `overflow-wrap:anywhere` cho tên/fact/line; chưa thêm print stylesheet | Đã sửa một phần |
| 11 | Onboarding không có `Bảng quyền`, line 11 px | Line dùng 12 px chung; không thêm nút vì first-run chưa có màn quyền | Giữ nguyên có lý do |

## 3. Đã kiểm sau review

- `node --check` 5 file JS: pass.
- Ảnh + đo 390/1440: me 62–72 px, discover 62–79 px, event 71 px, onboarding 48–66 px (30 px ở 1440 vì một hàng), host 198/96 px.
- Contrast: me 5,47; discover 6,17; event 6,47; host 5,88 sau khi nâng muted lên 70 %; onboarding tối 9,14 / sáng 4,77.
- Check script trên server Node 4180: host **348/348**, discover **315/315** (sau lượt 3: **319/319** vì thêm assertion role-once), onboarding **1117/1117**.
  Onboarding có thêm một lỗi thật được bắt: hộp lý do ở 390 guest b7 chạm footer 8 px; đã bớt 10 px
  đệm trên của footer nên hộp nằm trên footer (711,9 so với 714 — lượt 2). Sau lượt 3 nới thêm
  còn **10,1 px** (711,9 so với 722).
- Chưa kiểm: trình đọc màn hình thật, Safari/iOS thật, in ấn.

## 4. Lượt soát 2 (auditor)

Auditor chỉ ra bốn chỗ còn thật:

1. **Trang Tài khoản lặp vai ba lần.** Header ghi `Đội dự án · Manager` / `Thành viên`, dải ghi
   `Vai · Manager`, thẻ dự án ghi `Manager · đội Nhà Chung` và thêm dòng `Vai Manager`; thẻ dự án
   còn sọc honey 3 px. Đã sửa: header chỉ nói phạm vi (`Đội dự án · Nhà Chung`, `Tổ chức · Nhà Chung`,
   `Quản trị banbe`, `Tài khoản cá nhân`); thẻ dự án bỏ dòng Vai, bỏ tên vai khỏi dòng đậm và bỏ sọc.
   Vai chỉ còn trong dải. Ảnh: `frames/roleband-2026-12-03/me-member-390.png`,
   `me-manager-390.png`.
2. **Sọc 3 px còn ở consent host và adminband.** Đã bỏ cả hai, giữ viền 1 px; consent host vẫn
   đọc được bằng chữ "Chế độ tổ chức". Ảnh onboarding guest trong cùng thư mục frames.
3. **`roles.md` lệch bản render.** Sơ đồ cũ vẽ avatar/tên người cho mọi cụm, chip chỉ từ 700,
   token không tồn tại (`--rb-accent`, `--me-paper`...), câu "host là cụm duy nhất có bộ chuyển vai"
   sai, và câu "không có reduced-motion" sai. Đã viết lại sơ đồ host vs 4 cụm, bảng token theo
   mapping thật, câu chuyển vai, và ghi shared có `prefers-reduced-motion`.
4. **CSS chết.** Đã xoá `.rb-id`, `.rb-idb`, `.rb-kicker`, `.rb-line`, `.rb-actions`, rule gạch chân
   `.rb-perms` và border/radius chết ở host; `.rb-who`/`.rb-line` ở discover; `.roleband-in` /
   `.roleband-line` ở event. Host band giờ phẳng như 4 cụm, không còn khai báo card bị shared đè.

Auditor cũng nêu hai việc không sửa trong lượt này: dữ liệu vai vẫn là 5 bản copy (prototype tĩnh,
đã ghi ở `roles.md` §5) và dải host vẫn có layout 3 cột riêng vì có avatar + 4 chip (cùng grammar,
khác hàng). Ảnh after đã đưa vào `frames/roleband-2026-12-03/`; `tmp/` không còn là bằng chứng duy nhất.
Check onboarding đổi sang `BASE` như hai cụm kia, `BB_BASE` vẫn là fallback.

Re-run sau lượt 2: host **348/348**, discover **315/315**, onboarding **1117/1117**. Probe Tài khoản
390: member/manager/admin đều còn **1** lần tên vai, trong `.rb-band-name`; `.me-project` có
`border-left` 1 px; không tràn ngang.

## 5. Lượt soát 3 (auditor 2)

Auditor 2 chỉ ra ba chỗ vai còn lặp ngoài dải và hai lỗi tài liệu/CSS:

1. **Discover lặp `Đội · Manager` 12 lần ở danh sách b1** (5 card footer + 7 `rr-where`) và
   `Admin` qua `roleTag()`. Đã đổi tag thành phạm vi/hành động: team `Đội của bạn`, admin
   `Duyệt & gỡ`; bỏ `Bạn là ...` khỏi `ev-note` và `teamCopy`; check tag đổi hợp đồng (nay 319). Probe b1:
   `Manager` **1** (dải), `Đội · Manager` **0**, `Đội của bạn` **12**.
2. **Onboarding còn "Bạn là ..."** trong `welcomeNote`, `welcomeLede`, team gate, rồi login,
   session và finish. Đã bỏ mệnh đề vai; login/session/finish dùng phạm vi (tài khoản/tổ chức/
   dự án/quyền quản trị); band line host/team bỏ tên vai. Probe 1440 member: `Bạn là` **0**.
   Check gate team đổi từ "gọi đúng vai" sang "nói vì sao" (`Không cần chế độ tổ chức`).
3. **Host còn "Bạn là Host"** ở CR foot; đổi thành câu quyền. Nhân đó bỏ các cụm "Bạn là ..."
   trong host moneyWhy/gate/admin note; đổi event `Chủ nhà` → `người tổ chức`, bỏ nhãn vai khỏi
   `ROLE_NOTES` (guest/manager/finance/lane/helper/admin). Đổi CTA discover `Quản lý buổi của bạn #b1`
   (bỏ nhãn Host), admin CR/notice `Banbe` → `Quản trị`, live region chỉ đọc tên state.
4. **Host CSS chết**: `.rb` grid 2 cột + `.rb-id`/`.rb-line`/`.rb-actions` trong container 560/834
   vẫn còn dù markup dùng `.rb-band-*`; đã xoá. `roles.md` row 19 giờ đúng.
5. **Tài liệu**: sửa "không chip 62–79" thành 48–79 (onboarding 48–66); bước me thành
   `#b4`, `#b7`, `#b9`, discover `#b1`, `#b7`; thêm 3 ảnh/10 frame và row 20–22.

Step 9 bỏ hẳn hàng `Vai | …` và check đổi từ `roleDd.length > 0` sang `roleDd === ''`; hosting
summary của team đổi `Host của dự án` → `Theo quyền dự án`. Gap gate/footer onboarding 390 guest
b7: **10,1 px** (trước 2,1). Re-run sau lượt 3: host
**348/348**, discover **319/319**, onboarding **1117/1117**. Đã thêm assertion role-once cho
discover (319) và đổi onboarding step 9 sang không lặp vai; host/me vẫn dùng probe tay, chưa có
một assertion chung cho cả ba suite. Việc tiếp theo: gom role data về một fixture và thêm
assertion host/me.
