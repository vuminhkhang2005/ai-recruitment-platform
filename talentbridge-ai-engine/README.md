# TalentBridge AI Engine (`TalentBridge-Transformer-BiEncoder v3.0`)

Dịch vụ suy luận AI (FastAPI + PyTorch) cho hệ thống **TalentBridge**, thực hiện bài toán **Đánh giá mức độ phù hợp ngữ nghĩa giữa Hồ sơ ứng viên (CV) và Bản mô tả công việc (JD)** bằng phương pháp **tinh chỉnh (fine-tune) 6 tầng cuối của mô hình tiền huấn luyện đa ngôn ngữ `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2`** kết hợp **đầu hợp nhất tương tác chéo đa nhiệm (Dual-Tower Cross-Interaction Multi-Task Head)** (`118.111.652` tham số tổng cộng, trong đó `11.104.676` tham số huấn luyện trực tiếp trên `9.977` cặp CV–JD song ngữ Anh–Việt).

---

## 1. Cấu trúc thư mục (tích hợp trong `ai-recruitment-platform/talentbridge-ai-engine/`)

```text
talentbridge-ai-engine/
├── dataset/
│   └── cv_jd_vietnamese_dataset.json              # Tập dữ liệu song ngữ Việt–Anh bổ trợ
├── models/
│   ├── cv_jd_transformer_biencoder.pt             # Checkpoint đầu Dual-Tower Cross-Interaction (1.85 MB, lưu trực tiếp trên Git)
│   ├── cv_jd_biencoder.pt                         # Checkpoint Bi-Encoder nhẹ dự phòng (265 KB)
│   ├── tfidf_svd.joblib                           # Pipeline TF-IDF + SVD bổ trợ (6.94 MB)
│   ├── evaluation_metrics.json                    # Kết quả benchmark 4 phương pháp trên tập test độc lập (n = 1.497)
│   └── transformer_backbone_finetuned/
│       ├── config.json                            # Cấu hình backbone đã fine-tune
│       ├── tokenizer.json & tokenizer_config.json # Bộ tách từ đa ngôn ngữ
│       └── model.safetensors                      # Trọng số backbone fine-tune (448.8 MB — loại khỏi Git do giới hạn 100 MB của GitHub)
├── notebooks/
│   └── Train_Transformer_Colab_GPU.ipynb          # Notebook tái lập quá trình huấn luyện trên GPU
├── reports/figures/                               # Biểu đồ thực nghiệm 300 DPI (training_curves, benchmark_comparison, prediction_scatter)
├── tests/
│   └── test_ai_engine.py                          # Bộ kiểm thử đơn vị & tích hợp FastAPI TestClient (4/4 PASS)
├── build_real_dataset.py                          # Chuẩn bị 9.977 cặp CV–JD (7.977 HuggingFace + 2.000 Việt/song ngữ)
├── model_arch.py                                  # Trích xuất 6 đặc trưng cấu trúc ATS & chuẩn hóa Unicode NFC
├── transformer_model.py                           # Kiến trúc MiniLM-L12-v2 + Dual-Tower Cross-Interaction Multi-Task Head
├── train_transformer.py                           # Huấn luyện 6 epoch + đối chứng 4 phương pháp + sinh biểu đồ
├── main.py                                        # FastAPI Inference Microservice (cổng 8000)
├── Dockerfile                                     # Đóng gói container CPU-only tích hợp với docker-compose.yml
└── requirements.txt                               # Thư viện Python
```

---

## 2. Cơ chế nạp trọng số & dự phòng an toàn (Graceful Fallback)

1. **Khi có tệp trọng số cục bộ (`models/transformer_backbone_finetuned/model.safetensors`, `448,8 MB`)**: `main.py` nạp trực tiếp trọng số backbone đã fine-tune từ ổ đĩa cục bộ (`backbone_weights_source: "local_finetuned"`) kết hợp đầu `cv_jd_transformer_biencoder.pt`.
2. **Khi clone sạch từ GitHub (không đi kèm tệp `> 100 MB`)**: `main.py` tự động tải backbone tiền huấn luyện `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` từ HuggingFace Hub và nạp kết hợp checkpoint đầu `cv_jd_transformer_biencoder.pt` đã fine-tune lưu sẵn trong repo (`backbone_weights_source: "huggingface_pretrained_fallback"`), hoặc bạn có thể tái lập lại tệp `model.safetensors` bằng `python train_transformer.py` / Colab notebook.
3. **Khi dịch vụ FastAPI tạm ngắt**: Backend Spring Boot (`AiService.java`) tự động chuyển về bộ chấm điểm kỹ năng cấu trúc cục bộ để luồng ứng tuyển không bị gián đoạn.

---

## 3. Khởi chạy, Kiểm thử & Tái lập huấn luyện

```bash
# 1. Cài phụ thuộc và chạy bộ kiểm thử tự động (4/4 PASS)
pip install -r requirements.txt
python -m unittest -v tests/test_ai_engine.py

# 2. Khởi chạy FastAPI AI Engine (cổng 8000)
python main.py

# 3. (Tùy chọn) Tái lập toàn bộ quá trình huấn luyện & đánh giá trên 9.977 cặp CV-JD
python build_real_dataset.py
python train_transformer.py
```

### Các Endpoint chính
- `GET http://localhost:8000/health` — Kiểm tra trạng thái nạp mô hình (`model_loaded`, `backbone_weights_source`, `total_parameters: 118111652`).
- `GET http://localhost:8000/api/v1/ai-engine/metrics` — Kết quả thực nghiệm 4 phương pháp trên tập Test độc lập (`n = 1.497`: MAE `10,82`, RMSE `17,34`, Pearson `r = 0,7150`, Spearman `ρ = 0,7177`, Accuracy `71,88%`, Macro F1 `69,52%`).
- `POST http://localhost:8000/api/v1/ai-engine/predict` — Dự đoán 4 điểm thành phần (`overall_score`, `skill_score`, `experience_score`, `keyword_score`), `cosine_similarity` và `inference_time_ms`.
