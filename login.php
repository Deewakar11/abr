<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/security.php';

startSecureSession();
$pdo = getDbConnection();
$error = '';
$csrf = getCsrfToken();

$adminCount = (int)$pdo->query("SELECT COUNT(*) FROM admin_users WHERE role = 'super_admin'")->fetchColumn();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verifyCsrfToken($_POST['csrf_token'] ?? null)) {
        $error = 'Invalid CSRF token.';
    } elseif ($adminCount === 0) {
        $name = trim((string)($_POST['name'] ?? ''));
        $email = strtolower(trim((string)($_POST['email'] ?? '')));
        $pass = (string)($_POST['password'] ?? '');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($pass) < 8) {
            $error = 'Enter a valid email and minimum 8-character password.';
        } else {
            $stmt = $pdo->prepare("INSERT INTO admin_users (full_name, email, password_hash, role) VALUES (?, ?, ?, 'super_admin')");
            $stmt->execute([$name, $email, password_hash($pass, PASSWORD_DEFAULT)]);
            header('Location: /admin/login.php?setup=done');
            exit;
        }
    } else {
        $email = strtolower(trim((string)($_POST['email'] ?? '')));
        $pass = (string)($_POST['password'] ?? '');
        $stmt = $pdo->prepare('SELECT * FROM admin_users WHERE email = ? AND is_active = 1 LIMIT 1');
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        if ($user && password_verify($pass, $user['password_hash'])) {
            session_regenerate_id(true);
            $_SESSION['admin_user'] = [
                'id'    => $user['id'],
                'name'  => $user['full_name'],
                'email' => $user['email'],
                'role'  => $user['role'],
            ];
            $pdo->prepare('UPDATE admin_users SET last_login_at = NOW() WHERE id = ?')->execute([$user['id']]);
            header('Location: /admin/dashboard.php');
            exit;
        }
        $error = 'Invalid email or password.';
    }
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Admin Login | ST. A.B.R. PUBLIC SCHOOL</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light d-flex align-items-center min-vh-100">
  <div class="container" style="max-width:440px;">
    <div class="card shadow-sm">
      <div class="card-header text-white fw-bold" style="background:#0E1F3D;">
        <?= $adminCount === 0 ? 'First-Run Super Admin Setup' : 'Admin Portal Sign In' ?>
      </div>
      <div class="card-body p-4">
        <?php if ($error): ?>
          <div class="alert alert-danger py-2 small"><?= e($error) ?></div>
        <?php endif; ?>
        <form method="post">
          <input type="hidden" name="csrf_token" value="<?= e($csrf) ?>">
          <?php if ($adminCount === 0): ?>
            <div class="mb-3"><label class="form-label small fw-semibold">Full Name</label><input class="form-control" name="name" required></div>
          <?php endif; ?>
          <div class="mb-3"><label class="form-label small fw-semibold">Email</label><input type="email" class="form-control" name="email" required></div>
          <div class="mb-3"><label class="form-label small fw-semibold">Password</label><input type="password" class="form-control" name="password" minlength="8" required></div>
          <button type="submit" class="btn btn-danger w-100"><?= $adminCount === 0 ? 'Create Super Admin' : 'Sign In' ?></button>
        </form>
      </div>
    </div>
  </div>
</body>
</html>
