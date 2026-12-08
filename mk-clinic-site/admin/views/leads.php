<?php $leads = db()->query('SELECT * FROM leads ORDER BY id DESC LIMIT 500')->fetchAll(); ?>
<h1>Заявки</h1>
<p class="lead">Всё, что отправили через форму записи. Данные хранятся на вашем сервере в России.</p>
<p><a class="btn btn--ghost" href="?p=leads_csv">Скачать для Excel</a></p>
<?php if (!$leads): ?><div class="card"><p>Заявок пока нет. Как только кто-то запишется через сайт, заявка появится здесь.</p></div>
<?php else: ?>
<div class="card table-wrap"><table class="table">
  <thead><tr><th>Дата</th><th>Имя</th><th>Телефон</th><th>Время</th><th>КТ</th><th>Статус</th><th></th></tr></thead>
  <tbody>
  <?php foreach ($leads as $l): ?>
    <tr class="<?= $l['status'] === 'done' ? 'is-done' : '' ?>">
      <td><?= e($l['created_at']) ?></td><td><?= e($l['name']) ?></td>
      <td><a href="<?= tel($l['phone']) ?>"><?= e($l['phone']) ?></a></td><td><?= e($l['time']) ?></td><td><?= $l['has_ct'] ? 'есть' : '—' ?></td>
      <td><form method="post"><?= csrf_field() ?><input type="hidden" name="act" value="lead_status"><input type="hidden" name="id" value="<?= $l['id'] ?>">
        <?php if ($l['status'] === 'done'): ?><input type="hidden" name="status" value="new"><button class="chip chip--done">Обработана</button>
        <?php else: ?><input type="hidden" name="status" value="done"><button class="chip">Новая · отметить</button><?php endif; ?></form></td>
      <td><form method="post" onsubmit="return confirm('Удалить заявку?')"><?= csrf_field() ?><input type="hidden" name="act" value="lead_del"><input type="hidden" name="id" value="<?= $l['id'] ?>"><button class="linkbtn" title="Удалить">✕</button></form></td>
    </tr>
  <?php endforeach; ?>
  </tbody></table></div>
<?php endif; ?>
