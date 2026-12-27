export interface GalleryItem {
  id: string;
  titleEn: string;
  titleVi: string;
  category: 'CINEMA' | 'AI_PROD' | 'SOUND' | 'GEOMETRY';
  descriptionEn: string;
  descriptionVi: string;
  imageUrl: string;
  cameraSpecs: string;
  techTag: string;
  accentColor: 'bauhaus-red' | 'bauhaus-blue' | 'bauhaus-yellow' | 'black';
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "g1",
    titleEn: "ViewfinderMedia Cinematic Frame",
    titleVi: "Khung Hình Điện Ảnh ViewfinderMedia",
    category: "CINEMA",
    descriptionEn: "Cinematic depth composition captured during local music production showreel with heavy dramatic backlighting.",
    descriptionVi: "Bố cục chiều sâu điện ảnh được ghi lại trong quá trình sản xuất video âm nhạc với ánh sáng ngược đầy kịch tính.",
    imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=1200&auto=format&fit=crop",
    cameraSpecs: "RED V-RAPTOR / Angénieux EZ-1 Zoom / f/2.0",
    techTag: "ISO 1250 / 24FPS",
    accentColor: "bauhaus-red"
  },
  {
    id: "g2",
    titleEn: "Acoustic Synthesizer Grid",
    titleVi: "Hệ Thống Tổng Hợp Âm Thanh",
    category: "SOUND",
    descriptionEn: "Interactive acoustic module and patchbay configurations for tactile feedback design.",
    descriptionVi: "Các mô-đun âm thanh tương tác và cấu hình bảng cắm dây cho thiết kế phản hồi xúc giác tinh tế.",
    imageUrl: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=1200&auto=format&fit=crop",
    cameraSpecs: "Sony FX3 / FE 35mm f/1.4 GM",
    techTag: "96kHz / 24-bit PCM",
    accentColor: "bauhaus-blue"
  },
  {
    id: "g3",
    titleEn: "Brutalist Concrete Horizon",
    titleVi: "Đường Chân Trời Bê Tông Thô",
    category: "GEOMETRY",
    descriptionEn: "Stark modernist lines casting symmetrical shadows across raw brutalist concrete planes.",
    descriptionVi: "Đường nét tối giản hiện đại tạo ra bóng râm đối xứng hoàn hảo trên các bề mặt bê tông thô.",
    imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop",
    cameraSpecs: "Hasselblad X2D / XCD 28mm f/4",
    techTag: "f/8.0 / 1/250s",
    accentColor: "bauhaus-yellow"
  },
  {
    id: "g4",
    titleEn: "Neural Pathway Processing",
    titleVi: "Xử Lý Luồng Thần Kinh Nhân Tạo",
    category: "AI_PROD",
    descriptionEn: "Automated generative imagery depicting distributed node layers computing spatial metadata.",
    descriptionVi: "Hình ảnh tạo ra tự động mô tả các lớp nút phân tán đang tính toán siêu dữ liệu không gian.",
    imageUrl: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?q=80&w=1200&auto=format&fit=crop",
    cameraSpecs: "AI Stable Diffusion XL / ControlNet Grid",
    techTag: "AUTONOMOUS FLOW",
    accentColor: "black"
  },
  {
    id: "g5",
    titleEn: "Media Post-Production Desk",
    titleVi: "Bàn Kỹ Thuật Hậu Kỳ Truyền Thông",
    category: "CINEMA",
    descriptionEn: "Interactive video grading workspace setup with high contrast monitor setups for media delivery workflows.",
    descriptionVi: "Thiết lập không gian làm việc chỉnh màu video chuyên nghiệp với hệ thống màn hình độ tương phản cao.",
    imageUrl: "https://images.unsplash.com/photo-1535016120720-40c646be5580?q=80&w=1200&auto=format&fit=crop",
    cameraSpecs: "ARRI Alexa Mini / Master Prime 32mm",
    techTag: "ProRes 4444 XQ",
    accentColor: "bauhaus-blue"
  },
  {
    id: "g6",
    titleEn: "Stage Light Cyber-Rigging",
    titleVi: "Hệ Thống Ánh Sáng Sân Khấu",
    category: "GEOMETRY",
    descriptionEn: "Geometric steel trusses contrasting against deep black environments illuminated by laser light rays.",
    descriptionVi: "Hệ giàn thép hình học tương phản mạnh mẽ với nền tối sâu, được chiếu sáng bởi tia laser rực rỡ.",
    imageUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200&auto=format&fit=crop",
    cameraSpecs: "Canon R5 C / RF 15-35mm f/2.8L",
    techTag: "ISO 3200 / 1/120s",
    accentColor: "bauhaus-red"
  }
];
