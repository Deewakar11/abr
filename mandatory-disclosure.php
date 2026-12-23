<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/security.php';

$pdo = getDbConnection();
$general = $pdo->query("SELECT * FROM cbse_disclosure_fields WHERE section_code = 'A_GENERAL' ORDER BY sl_no ASC")->fetchAll();
$docsB = $pdo->query("SELECT * FROM cbse_documents WHERE section_code = 'B_DOCUMENTS' ORDER BY sl_no ASC")->fetchAll();
$docsC = $pdo->query("SELECT * FROM cbse_documents WHERE section_code = 'C_ACADEMICS' ORDER BY sl_no ASC")->fetchAll();
$results = $pdo->query("SELECT * FROM cbse_board_results ORDER BY exam_class ASC, sl_no ASC")->fetchAll();
$staff = $pdo->query("SELECT * FROM cbse_disclosure_fields WHERE section_code = 'D_STAFF' ORDER BY sl_no ASC")->fetchAll();
$infra = $pdo->query("SELECT * FROM cbse_disclosure_fields WHERE section_code = 'E_INFRASTRUCTURE' ORDER BY sl_no ASC")->fetchAll();
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Mandatory Public Disclosure | ST. A.B.R. PUBLIC SCHOOL</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">
  <div class="container py-5">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h2 fw-bold text-dark">CBSE Mandatory Public Disclosure (Appendix IX)</h1>
        <p class="text-muted mb-0">ST. A.B.R. PUBLIC SCHOOL, Renukoot, Sonbhadra (U.P.)</p>
      </div>
      <a href="/public/index.php" class="btn btn-outline-secondary btn-sm">Back to Home</a>
    </div>

    <div class="card mb-4">
      <div class="card-header fw-bold bg-dark text-white">A. General Information</div>
      <div class="table-responsive">
        <table class="table table-bordered mb-0">
          <tbody>
            <?php foreach ($general as $row): ?>
              <tr>
                <td style="width:70px;"><?= (int)$row['sl_no'] ?></td>
                <td class="fw-semibold"><?= e($row['information']) ?></td>
                <td><?= e($row['details']) ?></td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>
    </div>

    <div class="card mb-4">
      <div class="card-header fw-bold bg-dark text-white">B. Documents and Information</div>
      <div class="table-responsive">
        <table class="table table-bordered mb-0">
          <tbody>
            <?php foreach ($docsB as $doc): ?>
              <tr>
                <td style="width:70px;"><?= (int)$doc['sl_no'] ?></td>
                <td><?= e($doc['title']) ?></td>
                <td style="width:180px;">
                  <?php if (!empty($doc['pdf_path'])): ?>
                    <a class="btn btn-sm btn-danger" target="_blank" href="/public/download_pdf.php?code=<?= urlencode($doc['document_code']) ?>">View PDF</a>
                  <?php else: ?>
                    <span class="text-muted small">Pending Upload</span>
                  <?php endif; ?>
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
