<?php $photos = db()->query('SELECT * FROM photos ORDER BY id DESC')->fetchAll(); ?>
<h1>Фотографии</h1>
<p class="lead">Загрузите снимки, а потом выберите их в нужном разделе. Большие фото сами уменьшаются.</p>
<form method="post" enctype="multipart/form-data" class="card upload">
  <?= csrf_field() ?><input type="hidden" name="act" value="upload">
  <label class="drop"><input type="file" name="photos[]" accept="image/jpeg,image/png,image/webp" multiple required><span>Выберите фото или перетащите сюда</span></label>
  <button class="btn">Загрузить</button>
</form>
<div class="gallery">
  <?php foreach ($photos as $ph): ?>
    <figure><img src="<?= img($ph['file']) ?>" alt="" loading="lazy"><figcaption><?= e($ph['title']) ?></figcaption>
      <form method="post" onsubmit="return confirm('Удалить фото? Если оно стоит на сайте, там станет пусто.')"><?= csrf_field() ?><input type="hidden" name="act" value="photo_del"><input type="hidden" name="id" value="<?= $ph['id'] ?>"><button class="linkbtn">Удалить</button></form>
    </figure>
  <?php endforeach; ?>
</div>
