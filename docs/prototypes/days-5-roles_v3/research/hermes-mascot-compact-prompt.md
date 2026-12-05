# Prompt gửi Hermes `frontend` — linh vật nhỏ lại (2026-12-04, đợt 3)

> Bối cảnh: prototype ứng dụng sự kiện Việt Nam, phong cách “quiet paper” ấm, tối
> giản. Linh vật là một nhân vật nón lá vẽ tay (mũ rộng, mặt tròn, áo nâu, chân
> ngắn) đứng ở góc dưới phải khung màn, như một người dẫn. Hiện nó là một lớp nổi
> cao **104 px** trên điện thoại, **152 px** trên tablet và **180 px** ở desktop;
> ở desktop nó chiếm gần một phần ba chiều cao vùng nội dung bên phải và mọi vùng
> cuộn phải cắt đáy 220 px để nó không đè chữ.
>
> Owner nói: “linh vật đang chiếm nhiều chỗ quá”, muốn nó **nhỏ nhắn, xinh xắn**,
> “vừa đủ nhìn lại không chiếm nhiều diện tích”, lấy ví dụ một linh vật blob màu
> xanh rất nhỏ (khoảng 50–60 px) đứng cạnh ô nhập liệu trong một app chat.
> Trước đó owner từng đòi nó **to rõ hơn** khi nó chỉ là icon 40 px bị cắt góc,
> nên lần này phải tránh cả hai cực: không cụt, không choán chỗ.
>
> Ràng buộc: một linh vật mỗi màn; 9 biểu cảm (mắt/miệng/tay) đổi theo trạng
> thái; chạm để mở một bubble gợi ý (không tự mở); palette paper/surface/ink/clay;
> không thêm màu, không mascot thứ hai, không hoạt hình rườm rà; tôn trọng
> reduce-motion.

Câu hỏi:

1. Với một nhân vật **cả người, có mũ rộng và chân**, cỡ hiển thị nào là điểm
   ngọt cho điện thoại / tablet / desktop để vẫn đọc được mặt và dáng mà không
   choán chỗ? Cho số đo cụ thể và ngưỡng dưới mà chi tiết bắt đầu mất.
2. Nếu ở cỡ nhỏ đó cái mũ rộng làm nhân vật trông như một cái đĩa, nên cắt cú
   (bust: mũ + mặt + vai) hay giữ cả người? Nêu tiêu chí chọn và cái mất đi.
3. Đặt ở đâu, lề bao nhiêu, có nên đứng trên thanh dock/thanh đặt vé hay nép
   cạnh nó? Vùng chạm tối thiểu và cách giữ vùng chạm 44 px khi hình chỉ 48–64 px.
4. Nhãn “Gợi ý” và bubble nên đổi cỡ thế nào để không lấn át một linh vật nhỏ?
5. Ba quy tắc đo được để một linh vật nhỏ vẫn “xinh” chứ không thành icon lạc
   lõng, và một thứ nên tránh.

Trả lời tối đa 400 từ, tiếng Việt, chỉ nguyên tắc và số đo. Đây là research,
không sửa file, không cần đọc repo.
