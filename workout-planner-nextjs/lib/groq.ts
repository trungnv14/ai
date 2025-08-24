import Groq from 'groq-sdk';

if (!process.env.GROQ_API_KEY) {
  throw new Error('GROQ_API_KEY is not set in environment variables');
}

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export interface WorkoutRequest {
  bodyParts: string[];
  days: string;
  level: string;
}

export async function generateWorkoutPlan(request: WorkoutRequest): Promise<string> {
  const { bodyParts, days, level } = request;
  
  // Tạo danh sách bài tập cụ thể theo bộ phận
  const getExercisesByBodyPart = (part: string) => {
    const exercises: { [key: string]: string[] } = {
      'Arms': ['Hít đất', 'Chống đẩy tay hẹp', 'Gập bụng với tay', 'Plank với chống đẩy', 'Nâng tạ chai nước'],
      'Legs': ['Squat', 'Lunge', 'Nâng gót chân', 'Squat một chân', 'Bước lên bậc'],
      'Back': ['Hít đất rộng', 'Superman', 'Chèo thuyền', 'Plank', 'Cầu vai'],
      'Shoulders': ['Nâng tay sang ngang', 'Nâng tay lên trên', 'Xoay vai', 'Chống đẩy pike', 'Nâng tạ chai nước'],
      'Chest': ['Hít đất', 'Hít đất rộng', 'Hít đất kim cương', 'Dips ghế', 'Ép ngực với chai nước'],
      'Abs': ['Gập bụng', 'Plank', 'Xe đạp', 'Russian twist', 'Nâng chân']
    };
    return exercises[part] || ['Hít đất', 'Squat', 'Plank'];
  };

  const exerciseList = bodyParts.flatMap(part => getExercisesByBodyPart(part));

  const prompt = `BẮT BUỘC TRẢ LỜI BẰNG TIẾNG VIỆT HOÀN TOÀN!

Tạo kế hoạch tập luyện ${days} ngày cho người ${level} tập trung vào: ${bodyParts.join(', ')}.

CHỈ SỬ DỤNG CÁC BÀI TẬP SAU ĐÂY (không được tự tạo tên bài tập khác):
${exerciseList.join(', ')}

YÊU CẦU NGHIÊM NGẶT:
- Chỉ sử dụng tiếng Việt 100%
- Chỉ dùng các bài tập trong danh sách trên
- Mô tả kỹ thuật thực tế, đúng đắn
- Phù hợp với người ${level}
- ${days} ngày tập khác nhau

VÍ DỤ ĐỊNH DẠNG ĐÚNG:
NGÀY 1:
- Hít đất: 3 set x 8-12 lần (nghỉ 60 giây)
  Kỹ thuật: Nằm sấp, tay đặt rộng bằng vai, đẩy người lên xuống thẳng

- Squat: 3 set x 15-20 lần (nghỉ 45 giây)
  Kỹ thuật: Đứng thẳng, chân rộng bằng vai, ngồi xuống như ngồi ghế

QUAN TRỌNG: Chỉ dùng tên bài tập có thật, mô tả kỹ thuật chính xác!`;

  // Danh sách models để thử (theo thứ tự ưu tiên)
  const models = [
    "llama3-8b-8192",
    "llama3-70b-8192",
    "gemma-7b-it",
    "llama-3.1-8b-instant"
  ];

  for (const model of models) {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: "Bạn là huấn luyện viên thể hình chuyên nghiệp người Việt Nam với 10 năm kinh nghiệm. QUAN TRỌNG: Chỉ trả lời bằng tiếng Việt, chỉ sử dụng tên bài tập có thật trong thể hình, không được tự tạo tên bài tập. Mô tả kỹ thuật phải chính xác, thực tế và an toàn. Tuyệt đối không dùng tiếng Anh."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        model: model,
        temperature: 0.7,
        max_tokens: 2048,
        top_p: 1,
        stream: false,
      });

      return completion.choices[0]?.message?.content || 'Không thể tạo kế hoạch tập luyện. Vui lòng thử lại.';
    } catch (error) {
      console.error(`Error with model ${model}:`, error);
      // Thử model tiếp theo
      continue;
    }
  }

  // Nếu tất cả models đều lỗi
  throw new Error('Tất cả models AI hiện tại đang bảo trì. Vui lòng thử lại sau ít phút.');
}

export { groq };
