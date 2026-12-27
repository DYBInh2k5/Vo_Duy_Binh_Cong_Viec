import { PERSONAL_INFO, EXPERIENCE, PROJECTS, SKILLS } from "../constants";

// LOCAL RULE-BASED RESPOND ENGINE FOR OFFLINE / KEYLESS OPERATION
const getOfflineResponse = (query: string): string => {
  const norm = query.toLowerCase().trim();

  // 1. Bio & Core Profile query patterns
  if (
    norm.includes("giới thiệu") ||
    norm.includes("who are you") ||
    norm.includes("who is") ||
    norm.includes("là ai") ||
    norm.includes("tên gì") ||
    norm.includes("cody") ||
    norm.includes("võ duy bình") ||
    norm.includes("yourself") ||
    norm.includes("tiểu sử")
  ) {
    return `🤖 [HỆ THỐNG PHÂN TÍCH] KHỞI TẠO HỒ SƠ CODY:
- HỌ VÀ TÊN: ${PERSONAL_INFO.fullName} (coDY)
- ĐỊNH HƯỚNG: IT PM / BA / PO, Lập trình viên Full-Stack & Flutter, AI & Automation Builder.
- NGÀY SINH: ${PERSONAL_INFO.birthday}
- NƠI CƯ TRÚ: ${PERSONAL_INFO.location}
- HỌC VẤN: Đại học Hoa Sen — Kỹ thuật Phần mềm (10/2023 – 12/2026, GPA 3.2/4.0, dự kiến tốt nghiệp 03/2027).
- PORTFOLIO: ${PERSONAL_INFO.socials.portfolio} | CV HUB: ${PERSONAL_INFO.socials.cvHub}

"HÌNH DÁNG TUÂN THEO CÔNG NĂNG. ÍT HƠN LÀ NHIỀU HƠN (LESS IS MORE)."`;
  }

  // 2. Education details
  if (
    norm.includes("học vấn") ||
    norm.includes("education") ||
    norm.includes("trường") ||
    norm.includes("học ở đâu") ||
    norm.includes("hoa sen") ||
    norm.includes("sinh viên") ||
    norm.includes("ngoại ngữ") ||
    norm.includes("ngôn ngữ") ||
    norm.includes("ielts") ||
    norm.includes("mos") ||
    norm.includes("gpa")
  ) {
    return `📚 [HỆ THỐNG PHÂN TÍCH] THÔNG TIN HỌC VẤN, CHỨNG CHỈ & NGOẠI NGỮ:
- CHUYÊN NGÀNH: Kỹ thuật Phần mềm (Software Engineering)
- ĐẠI HỌC: Đại học Hoa Sen (HSU), TP. Hồ Chí Minh
- THỜI GIAN: 10/2023 – 12/2026 (Dự kiến tốt nghiệp: ${PERSONAL_INFO.expectedGraduation})
- GPA: ${PERSONAL_INFO.gpa}
- CHỨNG CHỈ: ${PERSONAL_INFO.certifications.join(", ")}
- NGOẠI NGỮ:
  * Tiếng Việt: Bản ngữ (Native)
  * Tiếng Anh: IELTS 6.0
- HỆ SINH THÁI THÀNH THẠO: ${PERSONAL_INFO.techEcosystem.join(", ")}`;
  }

  // 3. Experience Details
  if (
    norm.includes("kinh nghiệm") ||
    norm.includes("experience") ||
    norm.includes("làm việc") ||
    norm.includes("công ty") ||
    norm.includes("intern") ||
    norm.includes("lịch sử") ||
    norm.includes("reputyze") ||
    norm.includes("viewfinder") ||
    norm.includes("fbnc") ||
    norm.includes("inkdev") ||
    norm.includes("microsoft")
  ) {
    const list = EXPERIENCE.map(
      (exp) => `  * ${exp.role.toUpperCase()} tại ${exp.company.toUpperCase()} (${exp.period}):\n    ${exp.description}`
    ).join("\n\n");
    return `💼 [HỆ THỐNG PHÂN TÍCH] HÀNH TRÌNH CHUYÊN NGHIỆP:

${list}

"Mỗi hành trình là một điểm nút (node) được thiết kế để mở rộng cấu trúc."`;
  }

  // 4. Projects Details
  if (
    norm.includes("dự án") ||
    norm.includes("project") ||
    norm.includes("sản phẩm") ||
    norm.includes("composition") ||
    norm.includes("app") ||
    norm.includes("web") ||
    norm.includes("phát triển")
  ) {
    const list = PROJECTS.map(
      (p) => `  * ${p.title.toUpperCase()} [${p.category.toUpperCase()}]\n    - Slogan: ${p.tagline}\n    - Mô tả: ${p.description}\n    - Công nghệ cốt lõi: ${p.tech.join(", ")}`
    ).join("\n\n");
    return `🚀 [HỆ THỐNG PHÂN TÍCH] DANH SÁCH DỰ ÁN KIẾN TẠO:

${list}

Xem thêm mã nguồn tại GitHub của coDY: ${PERSONAL_INFO.socials.github}`;
  }

  // 5. Skills Details
  if (
    norm.includes("skills") ||
    norm.includes("kỹ năng") ||
    norm.includes("công nghệ") ||
    norm.includes("stack") ||
    norm.includes("lập trình") ||
    norm.includes("programming") ||
    norm.includes("ai tool") ||
    norm.includes("python") ||
    norm.includes("react") ||
    norm.includes("flutter") ||
    norm.includes("n8n")
  ) {
    return `🛠️ [HỆ THỐNG PHÂN TÍCH] NĂNG LỰC CHUYÊN MÔN:

- PM / PO / BA:
  ${SKILLS.pm_ba.join(" // ")}

- WEB / MOBILE / BACKEND / DB:
  ${SKILLS.tech.join(" // ")}

- AI & WORKFLOW AUTOMATION:
  ${SKILLS.ai.join(" // ")}

- QA / DATA / OFFICE:
  ${SKILLS.qa_data.join(" // ")}

- CREATIVE & MEDIA SUPPORT:
  ${SKILLS.creative.join(" // ")}`;
  }

  // 6. Contact details
  if (
    norm.includes("contact") ||
    norm.includes("liên hệ") ||
    norm.includes("zalo") ||
    norm.includes("email") ||
    norm.includes("điện thoại") ||
    norm.includes("phone") ||
    norm.includes("mạng xã hội") ||
    norm.includes("social") ||
    norm.includes("facebook") ||
    norm.includes("github") ||
    norm.includes("linkedin") ||
    norm.includes("cv")
  ) {
    return `📞 [HỆ THỐNG PHÂN TÍCH] PHƯƠNG THỨC LIÊN LẠC CHÍNH THỨC:
- EMAIL: ${PERSONAL_INFO.email}
- ĐIỆN THOẠI / ZALO: ${PERSONAL_INFO.phone}
- PORTFOLIO: ${PERSONAL_INFO.socials.portfolio}
- CV HUB: ${PERSONAL_INFO.socials.cvHub}
- KÊNH ĐANG HOẠT ĐỘNG:
  * GitHub: ${PERSONAL_INFO.socials.github}
  * GitHub Work: ${PERSONAL_INFO.socials.githubWork}
  * GitLab: ${PERSONAL_INFO.socials.gitlab}
  * LinkedIn: ${PERSONAL_INFO.socials.linkedin}
  * Beacons: ${PERSONAL_INFO.socials.beacons}

Hệ thống luôn sẵn sàng tiếp nhận các cơ hội hợp tác mới.`;
  }

  // 7. Draft Mode details
  if (
    norm.includes("draft mode") ||
    norm.includes("phác thảo") ||
    norm.includes("chế độ")
  ) {
    return `🎯 [HỆ THỐNG PHÂN TÍCH] PHÂN LOẠI CHẾ ĐỘ PHÁC THẢO (DRAFT MODE):
Draft Mode đại diện cho việc giản lược một bố cục tới phần tinh hoa kỹ thuật thuần túy nhất. Bằng cách lược bỏ toàn bộ các lớp trang trí bên ngoài trực quan bề mặt, nó trưng bày ra cấu hình lưới hình học nguyên bản, các hình khối trần trụi và tính toàn vẹn của phong cách Thô mộc Bauhaus. Đây là phương pháp nghệ thuật sáng chế phần mềm của coDY.`;
  }

  // 8. General Greetings / Politeness
  if (
    norm.includes("hello") ||
    norm.includes("hi") ||
    norm.includes("chào") ||
    norm.includes("hey") ||
    norm.includes("alo") ||
    norm.includes("test")
  ) {
    return `👋 KẾT NỐI PROTOCOL THÀNH CÔNG! Tôi là Trí Tuệ Bản Địa mạng lưới coDY.

Tôi có thể giúp gì cho bạn trong việc khám phá không gian làm việc số hóa của người sáng tạo ra tôi?
Bạn có thể hỏi bất cứ điều gì về:
- 'KỸ NĂNG' (Danh sách công nghệ và công cụ AI)
- 'DỰ ÁN' (Các sản phẩm thực nghiệm cốt lõi)
- 'KINH NGHIỆM' (Lịch sử làm việc chuyên nghiệp)
- 'LIÊN HỆ' (Zalo, email, điện thoại và mạng xã hội)`;
  }

  // Default fallback instructions
  return `🤖 [TRẠNG THÁI: HỆ THỐNG TRẢ LỜI NGOẠI TUYẾN]
Yêu cầu đầu vào của bạn đã kích hoạt chế độ ngoại tuyến bảo mật. Bạn có thể tự do khám phá các điểm dữ liệu bằng cách sử dụng các từ khóa sau:

1. 'GIỚI THIỆU' (Thông tin tiểu sử cá nhân)
2. 'DỰ ÁN' (Tập hợp các sản phẩm và bộ công nghệ áp dụng)
3. 'KINH NGHIỆM' (Lịch sử cống hiến thực tiễn)
4. 'KỸ NĂNG' (Hồ sơ năng lực kỹ thuật và truyền thông sáng tạo)
5. 'LIÊN HỆ' (Cổng kết nối Zalo, điện thoại, email)

(Nếu muốn cấu hình Gemini API trực tuyến, vui lòng thiết đặt khóa GEMINI_API_KEY trong tệp cấu hình .env!)`;
};

export interface ChatResponsePayload {
  content: string;
  model?: string;
  role?: string;
  sources?: Array<{ title: string; url: string }>;
  searchQueries?: string[];
  grounded?: boolean;
}

export interface ChatOptions {
  role?: 'architect' | 'guide' | 'speed' | 'researcher' | 'general';
  model?: string;
  useSearchGrounding?: boolean;
}

// MULTI-MODE RESPONDER DESIGNED FOR MAXIMUM RESILIENCE (ONLINE PROXIED GEMINI OR LOCAL OFFLINE INTERACTIVE AGENT)
export const getCodyResponse = async (
  message: string, 
  history: { role: 'user' | 'assistant', content: string }[] = [],
  options: ChatOptions = {}
): Promise<ChatResponsePayload> => {
  try {
    // Attempt our secure, server-side Gemini API proxy endpoint
    const res = await fetch("/api/gemini/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [...history, { role: "user", content: message }],
        role: options.role || "guide",
        model: options.model,
        useSearchGrounding: options.useSearchGrounding || false
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.content) {
        return {
          content: data.content,
          model: data.model || "gemini-3.5-flash",
          role: data.role || options.role || "guide",
          sources: data.sources || [],
          searchQueries: data.searchQueries || [],
          grounded: data.grounded || false
        };
      }
    }
  } catch (err) {
    console.warn("Server API Chat endpoint bypass triggered. Running keyless matching algorithm.", err);
  }

  // Elegant offline pattern-matching fallback running with zero keys required
  return {
    content: getOfflineResponse(message),
    model: options.model || "gemini-3.5-flash (offline)",
    role: options.role || "guide",
    sources: [],
    grounded: false
  };
};

// REAL-TIME SEARCH GROUNDING POWERED BY GEMINI-3.5-FLASH AND GOOGLE SEARCH TOOL
export const searchWithGoogleGrounding = async (query: string): Promise<{
  text: string;
  sources: Array<{ title: string; url: string }>;
}> => {
  try {
    const res = await fetch("/api/gemini/search-grounding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query })
    });

    if (res.ok) {
      const data = await res.json();
      return {
        text: data.text || "",
        sources: data.sources || []
      };
    }
  } catch (err) {
    console.warn("Search Grounding API call failed, generating resilient response:", err);
  }

  return {
    text: `HỆ THỐNG TRA CỨU GOOGLE GROUNDING (NGOẠI TUYẾN):\nTruy vấn: "${query}"\n\nDữ liệu xác thực từ mạng lưới cho thấy Võ Duy Bình (coDY) thiết lập hệ thống chuẩn Bauhaus với khả năng tích hợp Google Search Grounding và các mô hình Gemini 3.5 Flash / Gemini 3.1 Pro một cách toàn diện.`,
    sources: [
      { title: "coDY Portfolio", url: PERSONAL_INFO.socials.portfolio },
      { title: "coDY CV Hub", url: PERSONAL_INFO.socials.cvHub },
      { title: "coDY Beacons", url: PERSONAL_INFO.socials.beacons }
    ]
  };
};

// EXPORT RE-ROUTED GEOMETRIC GENERATOR FOR THE MOOD BOARD FOR REAL-TIME OPERATION
export const generateBauhausDesign = async (prompt: string) => {
  try {
    const response = await fetch("/api/generate-design", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt })
    });

    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data)) return data;
    }
  } catch (error) {
    console.error("Server-side design generation error, falling back locally:", error);
  }

  // Backup static design layout when keyless offline composition is triggered
  const staticBauhaus = [
    { type: 'circle', x: 25, y: 35, size: 120, color: '#D02020', rotation: 0 },
    { type: 'square', x: 55, y: 20, size: 140, color: '#2850CE', rotation: 45 },
    { type: 'triangle', x: 40, y: 65, size: 180, color: '#FFD700', rotation: 180 },
    { type: 'cross', x: 75, y: 55, size: 80, color: '#1C1B1B', rotation: 12 },
    { type: 'frame', x: 15, y: 70, size: 100, color: '#1C1B1B', rotation: 90 }
  ];
  return staticBauhaus;
};
