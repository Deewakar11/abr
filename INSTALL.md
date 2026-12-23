# Installation Instructions — ST. A.B.R. Public School (PHP 8+ & MySQL Edition)

## 1. Prerequisites
- PHP **8.1+** with `pdo_mysql`, `fileinfo`, `mbstring`, and `openssl` extensions enabled
- MySQL **8.0+** or MariaDB **10.6+**
- Apache 2.4 (`mod_rewrite`) or Nginx

## 2. Database Setup
1. Create a MySQL database and dedicated non-root user:
   ```sql
   CREATE DATABASE stabr_school_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'stabr_db_user'@'localhost' IDENTIFIED BY 'STRONG_PASSWORD_HERE';
   GRANT ALL PRIVILEGES ON stabr_school_db.* TO 'stabr_db_user'@'localhost';
   FLUSH PRIVILEGES;
   ```
2. Import the schema:
   ```bash
   mysql -u stabr_db_user -p stabr_school_db < database/schema.sql
   ```

## 3. Environment Configuration
Set environment variables in Apache VirtualHost (`SetEnv`), Nginx (`fastcgi_param`), or `.env` loader:
- `DB_HOST=127.0.0.1`
- `DB_PORT=3306`
- `DB_NAME=stabr_school_db`
- `DB_USER=stabr_db_user`
- `DB_PASS=your_database_password`

## 4. Storage Permissions
Ensure `/storage/pdfs` and `/storage/images` exist **outside** the public webroot or are blocked via `.htaccess`:
```apache
# Place inside storage/.htaccess
Require all denied
```
Uploaded PDFs are served only via `/public/download_pdf.php` with MIME and header confinement.

## 5. First-Run Super Admin Setup
Visit `https://stabrpublicschool.in/admin/login.php` in your browser. When no `super_admin` exists in `admin_users`, the setup screen prompts you to create the initial Super Admin account using `password_hash()` (Argon2id/Bcrypt).
