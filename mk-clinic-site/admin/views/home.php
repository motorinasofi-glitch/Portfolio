<?php
$cnt = fn($sql) => (int)db()->query($sql)->fetchColumn();
$edited = $cnt('SELECT COUNT(*) FROM content');
?>
<h1>Обзор</h1>
<p class="lead">Здесь собрано всё, чем наполняется сайт. Выберите раздел слева.</p>
<div class="stats">
  <a class="stat" href="?p=leads"><b><?= $newLeads ?></b><span>Новые заявки</span></a>
  <div class="stat"><b><?= $cnt('SELECT COUNT(*) FROM leads') ?></b><span>Всего заявок</span></div>
  <div class="stat"><b><?= count(SCHEMA) ?></b><span>Разделов сайта</span></div>
  <a class="stat" href="?p=photos"><b><?= $cnt('SELECT COUNT(*) FROM photos') ?></b><span>Фотографии</span></a>
</div>
<div class="card">
  <h2>Как это работает</h2>
  <ul>
    <li><b>Разделы сайта</b> — каждый блок страницы: первый экран, врач, цены, отзывы, вопросы и т. д. Меняйте тексты, цены, фото, добавляйте и удаляйте пункты.</li>
    <li><b>Звёздочки</b> — слово в <code>*звёздочках*</code> в заголовке станет курсивным и цветным.</li>
    <li><b>Заявки</b> — всё, что отправили через форму на сайте. Можно отметить обработанные и выгрузить в Excel.</li>
    <li><b>Фотографии</b> — загруженные снимки сами уменьшаются до нужного размера.</li>
  </ul>
  <p>Изменения появляются на сайте сразу после сохранения — заново выкладывать сайт не нужно.</p>
</div>
