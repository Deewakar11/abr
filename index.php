<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/security.php';

$pdo = getDbConnection();
$settingsRows = $pdo->query('SELECT setting_key, setting_value FROM site_settings')->fetchAll(PDO::FETCH_KEY_PAIR);
$facilities = $pdo->query('SELECT * FROM infrastructure_facilities ORDER BY sort_order ASC')->fetchAll();
$wings = $pdo->query('SELECT * FROM academic_wings ORDER BY sort_order ASC')->fetchAll();
$news = $pdo->query('SELECT * FROM news_events WHERE is_published = 1 ORDER BY event_date DESC LIMIT 5')->fetchAll();
$csrf = getCsrfToken();
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= e($settingsRows['school_name'] ?? 'ST. A.B.R. PUBLIC SCHOOL') ?> | Renukoot, Sonbhadra</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <style>
    :root { --maroon: #7A1120; --navy: #0E1F3D; --gold: #C89B3C; }
    .bg-navy { background-color: var(--navy); }
    .bg-maroon { background-color: var(--maroon); }
    .btn-maroon { background-color: var(--maroon); color: #fff; border-color: var(--maroon); }
    .btn-maroon:hover { background-color: #5C0B17; color: #fff; }
  </style>
</head>
<body class="bg-white text-dark">
  <div class="bg-maroon text-white py-2 small">
    <div class="container d-flex justify-content-between flex-wrap gap-2">
      <span><?= e($settingsRows['location_line'] ?? 'Renukoot, Sonbhadra, U.P.') ?> · <?= e($settingsRows['email_primary'] ?? 'info@stabrpublicschool.in') ?></span>
      <a href="/admin/login.php" class="text-warning text-decoration-none fw-semibold">Admin Portal</a>
    </div>
  </div>

  <nav class="navbar navbar-expand-lg navbar-dark bg-navy border-bottom border-warning">
    <div class="container">
      <a class="navbar-brand fw-bold" href="/public/index.php"><?= e($settingsRows['school_name'] ?? 'ST. A.B.R. PUBLIC SCHOOL') ?></a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="mainNav">
        <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-2">
          <li class="nav-item"><a class="nav-link active" href="/public/index.php">Home</a></li>
          <li class="nav-item"><a class="nav-link" href="/public/mandatory-disclosure.php">Mandatory Disclosure</a></li>
          <li class="nav-item"><a class="btn btn-maroon btn-sm ms-lg-2" href="#enquiry">Admission Enquiry</a></li>
        </ul>
      </div>
    </div>
  </nav>

  <section class="py-5 bg-light border-bottom">
    <div class="container">
      <div class="row align-items-center g-4">
        <div class="col-lg-7">
          <p class="text-uppercase fw-semibold small text-danger mb-2">CBSE Pattern Co-Educational School</p>
          <h1 class="display-5 fw-bold" style="color: var(--navy);">Quality CBSE Education in Renukoot</h1>
          <p class="lead text-secondary mt-3">Official Portal: <?= e($settingsRows['domain'] ?? 'stabrpublicschool.in') ?> · Affiliation: <?= e($settingsRows['affiliation_no'] ?? '') ?></p>
          <div class="d-flex gap-2 mt-4">
            <a href="#enquiry" class="btn btn-maroon px-4">Apply for Admission</a>
            <a href="/public/mandatory-disclosure.php" class="btn btn-outline-dark px-4">CBSE Mandatory Disclosure</a>
          </div>
        </div>
        <div class="col-lg-5">
          <div class="card border-0 shadow-sm p-4 bg-navy text-white">
            <h5 class="text-warning fw-bold">Session <?= e($settingsRows['current_session'] ?? '2026 – 27') ?></h5>
            <p class="small text-light mb-0">All campus facilities, circulars, faculty directories, and CBSE Appendix-IX PDFs are dynamically served from MySQL.</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section id="enquiry" class="py-5">
    <div class="container">
      <div class="row g-4">
        <div class="col-lg-6">
          <h2 class="h3 fw-bold mb-3" style="color: var(--navy);">Latest News & Circulars</h2>
          <div class="list-group">
            <?php foreach ($news as $item): ?>
              <div class="list-group-item">
                <div class="small text-muted"><?= e($item['event_date']) ?> · <?= e($item['item_type']) ?></div>
                <div class="fw-semibold"><?= e($item['title']) ?></div>
              </div>
            <?php endforeach; ?>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="card p-4">
            <h2 class="h4 fw-bold mb-3" style="color: var(--navy);">Online Admission Enquiry</h2>
            <form method="post" action="/public/submit_enquiry.php">
              <input type="hidden" name="csrf_token" value="<?= e($csrf) ?>">
              <div class="mb-2"><input class="form-control" name="student_name" placeholder="Student Full Name *" required></div>
              <div class="mb-2"><input class="form-control" name="parent_name" placeholder="Parent Name *" required></div>
              <div class="mb-2"><input class="form-control" name="applying_for_class" placeholder="Applying For Class *" required></div>
              <div class="mb-2"><input class="form-control" name="phone" placeholder="Mobile Number *" required></div>
              <button type="submit" class="btn btn-maroon w-100 mt-2">Submit Enquiry</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </section>

  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
