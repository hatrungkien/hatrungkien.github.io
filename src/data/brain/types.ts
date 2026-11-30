export interface BrainNode {
  id: string; // duy nhất toàn cây — dùng cho link /brain/#id
  label: string; // chữ hiển thị trên sơ đồ
  summary?: string; // 1 dòng tóm tắt
  details?: string; // HTML hiển thị trong panel khi click
  related?: string[]; // id các node liên quan
  posts?: string[]; // slug bài viết liên quan trong src/content/posts
  children?: BrainNode[];
}

/** Bản dịch của một node (theo id). Trường nào thiếu thì dùng bản tiếng Việt. */
export interface BrainText {
  label?: string;
  summary?: string;
  details?: string;
}
