<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/security.php';

$admin = requireAdminRole();
$pdo = getDbConnection();
$csrf = getCsrfToken();
$message = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verifyCsrfToken($_POST['csrf_token'] ?? null)) {
        http_response_code(403);
        exit('CSRF check failed.');
    }
    if (($_POST['action'] ?? '') === 'upload_cbse_pdf' && in_array($admin['role'], ['super_admin', 'compliance_officer'], true)) {
        try {
            $docId = (int)($_POST['doc_id'] ?? 0);
            $uploaded = handleSecurePdfUpload($_FILES['pdf_file'] ?? [], __DIR__ . '/../storage/pdfs');
            $stmt = $pdo->prepare("UPDATE cbse_documents SET pdf_path = ?, original_filename = ?, file_size_bytes = ?, uploaded_at = NOW(), verified_status = 'Uploaded & Verified' WHERE id = ?");
            $stmt->execute([$uploaded['stored_name'], $uploaded['original_name'], $uploaded['size_bytes'], $docId]);
            $message = 'CBSE PDF uploaded successfully.';
        } catch (Throwable $ex) {
            $message = 'Error: ' . $ex->getMessage();
        }
    }
}

$enquiriesCount = (int)$pdo->query('SELECT COUNT(*) FROM admission_enquiries')->fetchColumn();
$docs = $pdo->query('SELECT * FROM cbse_documents ORDER BY section_code, sl_no')->fetchAll();
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Admin Dashboard | ST. A.B.R. PUBLIC SCHOOL</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">
  <nav class="navbar navbar-dark px-4" style="background:#0E1F3D;">
    <span class="navbar-brand fw-bold">ST. A.B.R. Admin Console (<?= e($admin['role']) ?>)</span>
    <a href="/public/index.php" class="btn btn-sm btn-outline-light">Public Site</a>
  </nav>
  <div class="container py-4">
    <?php if ($message): ?><div class="alert alert-info small"><?= e($message) ?></div><?php endif; ?>
    <div class="row g-3 mb-4">
      <div class="col-md-4"><div class="card p-3"><div class="small text-muted">Admission Enquiries</div><div class="h3 mb-0"><?= $enquiriesCount ?></div></div></div>
      <div class="col-md-4"><div class="card p-3"><div class="small text-muted">CBSE Disclosure Slots</div><div class="h3 mb-0"><?= count($docs) ?></div></div></div>
    </div>
    <div class="card">
      <div class="card-header fw-bold">CBSE Disclosure PDF Manager</div>
      <div class="table-responsive">
        <table class="table table-sm align-middle mb-0">
          <tbody>
            <?php foreach ($docs as $d): ?>
              <tr>
                <td><?= e($d['section_code']) ?> #<?= (int)$d['sl_no'] ?></td>
                <td><?= e($d['title']) ?></td>
                <td><?= e($d['verified_status']) ?></td>
                <td>
                  <form method="post" enctype="multipart/form-data" class="d-flex gap-2">
                    <input type="hidden" name="csrf_token" value="<?= e($csrf) ?>">
                    <input type="hidden" name="action" value="upload_cbse_pdf">
                    <input type="hidden" name="doc_id" value="<?= (int)$d['id'] ?>">
                    <input type="file" name="pdf_file" accept="application/pdf" class="form-control form-control-sm" required>
                    <button type="submit" class="btn btn-sm btn-danger">Upload</button>
                  </form>
                </td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</body>
</html>
