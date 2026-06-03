# SwagStore - Jest Unit Testing and CI/CD

## Muc tieu bai tap

Project nay thuc hien cac yeu cau cua bai tap ca nhan:

- Unit Testing bang Jest cho JavaScript.
- Phan loai tai khoan: `admin`, `staff`, `customer`.
- `staff`/`admin` co the CRUD san pham.
- `staff`/`admin` co the tao don hang cho khach hang.
- `customer` chi duoc tao don hang cho chinh tai khoan cua minh.
- Co unit test va integration test cho cac chuc nang moi.
- Co GitHub Actions workflow cho CI/CD.
- Co cau hinh deploy mau cho Render va Railway.

## Chay project local

```bash
npm install
npm start
```

Mo trinh duyet tai:

```text
http://localhost:3000
```

## Chay test

```bash
npm test
```

Chay test kem coverage:

```bash
npm run test:coverage
```

## Chuc nang moi

- `models/Account.js`: role classification va permission helpers.
- `models/Product.js`: CRUD san pham doc/ghi tu `data/products.json`.
- `models/Order.js`: tao order cho customer boi staff/admin.
- `/staff/products`: API CRUD san pham cho staff/admin.
- `/staff/orders`: API tao don hang cho khach hang boi staff/admin.

## GitHub Actions

Workflow nam tai:

```text
.github/workflows/ci.yml
```

Workflow se chay khi push/pull request vao branch `main`:

1. Checkout repository.
2. Cai Node.js 20.
3. Chay `npm ci`.
4. Chay `npm run test:coverage`.
5. Neu push vao `main` va co secret `RENDER_DEPLOY_HOOK_URL`, workflow se goi Render deploy hook.

## Deploy Render

1. Tao Web Service moi tren Render tu GitHub repository.
2. Build command: `npm ci`.
3. Start command: `npm start`.
4. Health check path: `/`.
5. Neu muon GitHub Actions trigger deploy, tao Deploy Hook tren Render va luu vao GitHub secret `RENDER_DEPLOY_HOOK_URL`.

File `render.yaml` da co cau hinh mau.

## Deploy Railway

1. Tao Railway project tu GitHub repository.
2. Railway se dung Nixpacks de build Node.js app.
3. Start command: `npm start`.
4. Health check path: `/`.

File `railway.json` da co cau hinh mau.

## Checklist nop bai

- Source code da push len GitHub.
- Jest tests pass.
- GitHub Actions pass.
- Co anh chup tab Actions.
- Co link deploy Render/Railway neu giao vien yeu cau deploy that.
