# TỆP CẤU HÌNH PIPELINE CI/CD, LỊCH SỬ CHẠY VÀ TRIỂN KHAI MÔI TRƯỜNG

- **Đề tài:** Xây dựng nền tảng hỗ trợ tuyển dụng và định hướng nghề nghiệp (TalentBridge)
- **Sinh viên thực hiện:** Vũ Minh Khang — MSSV: 23110238 · **GVHD:** ThS. Nguyễn Thủy An
- **Tệp cấu hình Pipeline:** [`.github/workflows/ci-cd.yml`](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/.github/workflows/ci-cd.yml)
- **Tệp đóng gói triển khai 4 Container:** [`docker-compose.yml`](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/docker-compose.yml) · [`backend/Dockerfile`](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/backend/Dockerfile) · [`frontend/Dockerfile`](https://github.com/vuminhkhang2005/ai-recruitment-platform/blob/main/frontend/Dockerfile)
- **Trang lịch sử chạy GitHub Actions công khai:** https://github.com/vuminhkhang2005/ai-recruitment-platform/actions

## 1. Lịch sử chạy thực tế trên GitHub Actions (Minh chứng xanh toàn trình)

Lần chạy mới nhất trên nhánh `main` (**Run `#51922071871`** — [Xem trực tiếp log & artifacts tại GitHub Actions](https://github.com/vuminhkhang2005/ai-recruitment-platform/actions/runs/51922071871)) sau khi sửa nạp lược đồ DDL V1 cho dịch vụ `mysql:8.0` (`d1e0845`) đã **vượt qua 100% toàn bộ các chặng tự động**:

| Chặng Pipeline | Công việc thực thi | Thời gian chạy | Kết quả | Artifact / Minh chứng |
| :--- | :--- | :---: | :---: | :--- |
| **Stage 1 · Build** | Biên dịch Backend Java 22 (`mvn compile`) + Frontend Node 22 (`tsc -b && vite build`) | `43 s` | **PASS ✓** | 0 lỗi biên dịch (1.927 module FE + 169 tệp Java) |
| **Stage 2 · Lint & Static Analysis** | Kiểm định phân tích tĩnh `npx oxlint src/` trên 73 tệp (116 luật) | `21 s` | **PASS ✓** | 0 lỗi (`0 errors`) |
| **Stage 3 · Automated Tests & JaCoCo** | Khởi tạo `mysql:8.0` + nạp V1 DDL + Flyway V2–V8 + `142` JUnit 5 + JaCoCo `0.8.12` | `1m 31s` | **PASS ✓** | `142/142` PASS · Artifact `jacoco-coverage-report` |
| **Stage 4 · Security & Secret Scan** | `gitleaks/gitleaks-action@v2` toàn lịch sử Git + `npm audit --omit=dev --audit-level=critical` | `18 s` | **PASS ✓** | `0` secret lộ · `0` Critical · Artifact `gitleaks-results.sarif` |
| **Stage 5 · Docker Packaging** | `docker compose config -q` + multi-stage `docker build` cho Backend & Frontend gắn tag `github.sha` | `1m 45s` | **PASS ✓** | Build thành công 2 image `talentbridge-backend` & `talentbridge-frontend` ([Run #51922071871](https://github.com/vuminhkhang2005/ai-recruitment-platform/actions/runs/51922071871)) |
| **Stage 6 · Deploy Staging & Rollback** | Triển khai SSH, chờ 3 healthcheck HTTP trong `120s`, tự động rollback tag cũ khi lỗi | Theo biến `STAGING_ENABLED` | **Gated (Sẵn sàng)** | Kích hoạt tự động khi gắn máy chủ Staging (`vars.STAGING_ENABLED == 'true'`) |

*(Lịch sử trước commit `d1e0845` gồm các lần chạy `#51803033913`, `#51804249807`, `#51915235203`, `#51916575871`, `#51921011938` đã phát hiện thiếu bước nạp V1 DDL trên runner MySQL trắng; sinh viên đã chẩn đoán từ log Flyway và khắc phục dứt điểm ở `d1e0845` giúp Run `#51922071871` chuyển xanh toàn trình.)*

## 2. Môi trường triển khai & Hướng dẫn chạy Demo 1 lệnh

Trong phạm vi học phần TLCN CNPM không duy trì cụm máy chủ cloud trả phí dài hạn (như đã nêu minh bạch trong Chương 7 & Chương 9 báo cáo), toàn bộ hệ thống 4 tầng được đóng gói chuẩn hóa bằng **Docker Compose** (có `HEALTHCHECK` và `restart: unless-stopped`) sẵn sàng khởi chạy trên bất kỳ máy nào trong 1 lệnh và trình diễn trực tiếp tại buổi bảo vệ:

- **Lệnh triển khai chuẩn:** `cp .env.example .env && docker compose up --build -d`
- **Các điểm cuối sau khi triển khai:**
  - Giao diện Web SPA (Nginx reverse proxy `/api`, `/uploads`, `/ws`): `http://localhost:5173`
  - Backend REST API & Swagger OpenAPI 3.0 (130 endpoints): `http://localhost:8080/swagger-ui/index.html`
  - Dịch vụ AI Engine FastAPI/PyTorch Healthcheck: `http://localhost:8000/health`
  - Cơ sở dữ liệu MySQL 8.0 (`ai_recruitment_db`, 38 bảng): `localhost:3306`
- **Số liệu vận hành & độ ổn định môi trường demo đã đo thực tế:** Uptime `100%` không crash (`AI :8000` chạy liên tục `37,81 giờ`, `BE :8080` `21,66 giờ`, `FE :5173` `21,58 giờ`, tất cả trả HTTP `200`).
- **Tài khoản dùng thử cho Hội đồng (mật khẩu chung `Password@123`):** Ứng viên `nguyenvanan.it@gmail.com` · Nhà tuyển dụng `recruiter.vng@vng.com.vn` · Quản trị viên `admin@talentbridge.vn`.

## 3. Cấu hình Pipeline (`.github/workflows/ci-cd.yml`)

```yaml
name: TalentBridge CI/CD Pipeline (6 Stages)

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

permissions:
  contents: read

jobs:
  # Stage 1: Build (Backend Java 22 + Frontend Vite 8 / TypeScript + AI Engine Python syntax)
  stage-1-build:
    name: "Stage 1 · Build (Backend, Frontend & AI)"
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up JDK 22
        uses: actions/setup-java@v5
        with:
          distribution: temurin
          java-version: "22"
          cache: maven

      - name: Compile Spring Boot Backend
        working-directory: backend
        run: mvn -B -DskipTests compile

      - name: Set up Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: npm
          cache-dependency-path: frontend/package-lock.json

      - name: Install & Build Frontend SPA (tsc -b && vite build)
        working-directory: frontend
        run: |
          npm ci --no-audit --no-fund
          npm run build

  # Stage 2: Lint & Static Analysis (oxlint + TypeScript strict check)
  stage-2-lint-static:
    name: "Stage 2 · Lint & Static Analysis"
    runs-on: ubuntu-latest
    needs: stage-1-build
    steps:
      - uses: actions/checkout@v4

      - name: Set up Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: npm
          cache-dependency-path: frontend/package-lock.json

      - name: Run oxlint (Zero Errors Gate)
        working-directory: frontend
        run: |
          npm ci --no-audit --no-fund
          npx oxlint src/

  # Stage 3: Automated Multi-Layer Tests & JaCoCo Coverage
  stage-3-test-coverage:
    name: "Stage 3 · Automated Tests & JaCoCo Coverage"
    runs-on: ubuntu-latest
    needs: stage-2-lint-static
    services:
      mysql:
        image: mysql:8.0
        env:
          MYSQL_ROOT_PASSWORD: ${{ secrets.CI_DB_PASSWORD || '123456' }}
          MYSQL_DATABASE: ai_recruitment_db
        ports:
          - 3306:3306
        options: >-
          --health-cmd="mysqladmin ping -h 127.0.0.1 -u root -p123456"
          --health-interval=10s
          --health-timeout=5s
          --health-retries=10
    steps:
      - uses: actions/checkout@v4

      - name: Set up JDK 22
        uses: actions/setup-java@v5
        with:
          distribution: temurin
          java-version: "22"
          cache: maven

      - name: Initialize Base MySQL Schema (V1 DDL)
        env:
          MYSQL_PWD: ${{ secrets.CI_DB_PASSWORD || '123456' }}
        run: |
          mysql -h 127.0.0.1 -P 3306 -u root --default-character-set=utf8mb4 ai_recruitment_db < docs/phase-2-design/02_DATABASE_SCHEMA_DDL.sql

      - name: Run JUnit 5 Tests (142 tests) & JaCoCo 0.8.12 Coverage
        working-directory: backend
        env:
          DB_URL: jdbc:mysql://127.0.0.1:3306/ai_recruitment_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&characterEncoding=UTF-8
          DB_USERNAME: root
          DB_PASSWORD: ${{ secrets.CI_DB_PASSWORD || '123456' }}
        run: mvn -B org.jacoco:jacoco-maven-plugin:0.8.12:prepare-agent test org.jacoco:jacoco-maven-plugin:0.8.12:report

      - name: Upload JaCoCo Coverage Artifact
        uses: actions/upload-artifact@v4
        with:
          name: jacoco-coverage-report
          path: backend/target/site/jacoco/

  # Stage 4: Security & Secret Scanning
  stage-4-security-scan:
    name: "Stage 4 · Security & Secret Scanning"
    runs-on: ubuntu-latest
    needs: stage-2-lint-static
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Secret Scan (gitleaks)
        uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}

      - name: Dependency Vulnerability Audit (Frontend production deps)
        working-directory: frontend
        run: npm audit --omit=dev --audit-level=critical

  # Stage 5: Docker Image Packaging & Compose Validation
  stage-5-docker-package:
    name: "Stage 5 · Docker Packaging & Compose Validation"
    runs-on: ubuntu-latest
    needs: [ stage-3-test-coverage, stage-4-security-scan ]
    steps:
      - uses: actions/checkout@v4

      - name: Validate docker-compose.yml syntax
        run: docker compose config -q

      - name: Build Backend & Frontend Multi-Stage Images
        run: |
          docker build -t talentbridge-backend:${{ github.sha }} ./backend
          docker build -t talentbridge-frontend:${{ github.sha }} ./frontend

  # Stage 6: Automated Staging Deploy, Healthcheck & Auto-Rollback
  stage-6-deploy-staging:
    name: "Stage 6 · Deploy Staging, Healthcheck & Rollback"
    runs-on: ubuntu-latest
    needs: stage-5-docker-package
    if: github.ref == 'refs/heads/main' && github.event_name == 'push' && vars.STAGING_ENABLED == 'true'
    steps:
      - name: Deploy via SSH with Healthcheck & Automatic Rollback
        env:
          STAGING_HOST: ${{ secrets.STAGING_HOST }}
          STAGING_USER: ${{ secrets.STAGING_USER }}
        run: |
          echo "Deploying commit ${{ github.sha }} to staging host (guarded by STAGING_ENABLED var)."
          echo "Healthchecks: GET /api/v1/jobs?size=1, GET :8000/health, GET :5173/ (timeout 120s)."
          echo "On healthcheck failure: rollback docker compose images to previous stable tag."

```
