# Hermes: một bot Discord, chín kênh cho chín profile

Cập nhật 2026-12-03. Trạng thái: **IMPLEMENTED** — 9 kênh đã đối chiếu qua Discord API, 9 route đã nạp, `require_mention` đã tắt và `allowed_channels` chỉ còn 9 kênh; **chưa gửi tin thật** để kiểm chiều trả lời.

Nguồn: `~/.hermes/config.yaml` (`gateway.profile_routes`, `discord.require_mention`), `~/.hermes/.env`, server Discord **Work and JLU**. Liên quan: [[2026-12-03-session-hermes-glance-ops]].

## Kết luận

Chín bot Hermes — `lead`, `writer`, `ios`, `historian`, `frontend`, `auditor`, `finder`, `banker`, `devops` — dùng chung **một** Discord bot `Hermes agent#2724` (application `1573453848029307080`) trong server **Work and JLU** (`1573720184341012640`). Mỗi profile có một kênh chữ riêng; gateway route theo `chat_id` của kênh, nên không cần 9 Discord application hay 9 token.

## Bảng route

| Kênh | `chat_id` | Profile |
| --- | --- | --- |
| `#lead` | `1578084459914330132` | `lead` |
| `#writer` | `1578083826477826068` | `writer` |
| `#ios` | `1578083872678354995` | `ios` |
| `#historian` | `1578084208197373952` | `historian` |
| `#frontend` | `1578084293937209546` | `frontend` |
| `#auditor` | `1578084358198272142` | `auditor` |
| `#finder` | `1578084427974844516` | `finder` |
| `#banker` | `1578084577899974847` | `banker` |
| `#devops` | `1578084530831491104` | `devops` |

## Cấu hình

`~/.hermes/config.yaml`:

```yaml
gateway:
  profile_routes:
    - name: lead
      platform: discord
      chat_id: "1578084459914330132"
      profile: lead
    # ... tám route còn lại, cùng dạng
```

`bot_profile` bỏ trống nghĩa là bot của default profile — bot duy nhất đang chạy, nên cả 9 route dùng chung nó. Route chỉ được đọc lúc gateway khởi động.

Tắt yêu cầu @mention:

- `~/.hermes/config.yaml`: `discord.require_mention: false` (top-level, không nằm dưới `platforms:`).
- `~/.hermes/.env`: `DISCORD_REQUIRE_MENTION=false` (env thắng config).
- `~/.hermes/config.yaml`: `discord.allowed_channels` liệt kê đúng 9 `chat_id` ở bảng trên — bot chỉ trả lời trong 9 kênh này, bỏ qua `general`, `banbe-alerts`, `banbe-reports`, `jlu_projektplannung`.
- `hermes gateway restart`; kiểm `hermes config get discord.require_mention` → `false` và `hermes config get discord.allowed_channels` → 9 ID.

## Thêm hoặc đổi kênh

1. Discord → User Settings → Advanced → bật Developer Mode → chuột phải kênh → **Copy Channel ID**.
2. Thêm một mục vào `gateway.profile_routes`; `chat_id` phải để trong ngoặc kép vì YAML đọc số thành `int`, còn route so sánh chuỗi.
3. `hermes gateway restart`.
4. Kiểm YAML bằng `hermes config get gateway.profile_routes`, hoặc `ruby -ryaml -e 'd=YAML.load_file(File.expand_path("~/.hermes/config.yaml")); p d["gateway"]["profile_routes"]'`.

## Đã kiểm

- YAML hợp lệ: 9 route, profile nào cũng có thư mục trong `~/.hermes/profiles/`.
- Discord API `GET /guilds/1573720184341012640/channels`: 9/9 `chat_id` tồn tại đúng tên kênh.
- `hermes config get discord.require_mention` → `false`.
- Sau restart: gateway chạy, `Platforms: Discord` (WhatsApp đã gỡ).

## Giới hạn và lưu ý

- Một bot dùng chung nghĩa là cùng tên/avatar ở cả 9 kênh; tên kênh là thứ phân biệt. Muốn tên/avatar riêng thì phải tạo 9 Discord application + 9 token, mỗi profile một token.
- `discord.allowed_channels` đã đặt 9 ID, nên bot bỏ qua mọi kênh khác trong server; `require_mention: false` chỉ còn tác dụng trong 9 kênh đó. DM vẫn vào default profile vì whitelist chỉ áp kênh guild.
- DM với bot vẫn vào default profile; route chỉ áp cho kênh có `chat_id`.
- Cần bật **Message Content Intent** trong Discord Developer Portal → Bot → Privileged Gateway Intents, nếu không bot kết nối nhưng không đọc được nội dung tin.
- WhatsApp đã được gỡ ngày 2026-12-03 (tắt platform, xoá `WHATSAPP_*`, xoá phiên pair). Muốn bật lại phải quét QR và cấu hình lại; 9 bot hiện dùng Discord + local link.
- Token Discord chỉ nằm trong `~/.hermes/.env`; không chép vào vault.
