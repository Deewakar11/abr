# Hosting & Production Deployment Guide — stabrpublicschool.in

## Option A: cPanel / Shared Linux Hosting
1. Select **PHP 8.2+** in MultiPHP Manager.
2. Upload `/php-mysql-edition/` contents so `/public/` maps to `public_html/` and `/config/`, `/includes/`, `/storage/` sit one level above `public_html/` for security.
3. Create the MySQL database via **MySQL Database Wizard**, import `database/schema.sql` via **phpMyAdmin**, and configure `DB_*` credentials.
4. Enable **AutoSSL / Let's Encrypt** for `https://stabrpublicschool.in` and force HTTPS redirection.
5. Configure weekly automated backups using cPanel Backup + cron `mysqldump`:
   ```bash
   mysqldump -u stabr_db_user -p'PASSWORD' stabr_school_db | gzip > /backups/stabr_$(date +\%F).sql.gz
   ```

## Option B: Ubuntu VPS (Nginx + PHP-FPM 8.2 + MySQL 8)
1. Install packages: `nginx php8.2-fpm php8.2-mysql mysql-server certbot python3-certbot-nginx`.
2. Set `upload_max_filesize = 12M` and `post_max_size = 14M` in `/etc/php/8.2/fpm/php.ini`.
3. Point Nginx `root` to `/var/www/stabr/public` and deny direct access to `/storage`, `/config`, and `/database`.
4. Issue SSL certificate: `sudo certbot --nginx -d stabrpublicschool.in -d www.stabrpublicschool.in`.

## Verification Checklist Before Going Live
- Replace all `[Placeholder ...]` entries in **Website Settings**, **CBSE General Info**, **Faculty Directory**, **SMC/PTA**, and **Board Results**.
- Upload all signed PDF certificates under **CBSE Disclosure -> B & C. PDF Documents**.
- Test the **Online Admission Enquiry** form and verify entries appear in `/admin/dashboard.php`.
- Test database snapshot export and restore from Backup & Recovery.
