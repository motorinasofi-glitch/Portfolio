<?php
$key = $_GET['s']; $def = SCHEMA[$key]; $val = section($key);
$photos = db()->query('SELECT file, title FROM photos ORDER BY id DESC')->fetchAll();

function field_input(string $name, array $fd, $v, array $photos): string {
    [$type, $label] = $fd; $hint = $fd[2] ?? '';
    if ($type === 'textarea') return '<textarea name="' . $name . '" rows="' . max(2, min(8, substr_count((string)$v, "\n") + 2)) . '">' . e((string)$v) . '</textarea>';
    if ($type === 'image') {
        $h = '<div class="imgfield">';
        $h .= '<div class="imgfield__prev">' . ($v ? '<img src="' . img((string)$v) . '" alt="">' : '<span>нет фото</span>') . '</div><div class="imgfield__ctrl">';
        $h .= '<label class="btn btn--ghost btn--file">Загрузить новое<input type="file" name="' . str_replace('f[', 'f[', $name) . '" accept="image/jpeg,image/png,image/webp" hidden data-preview></label>';
        if ($photos) {
            $h .= '<select data-pick><option value="">…или выбрать из загруженных</option>';
            foreach ($photos as $ph) $h .= '<option value="' . e($ph['file']) . '">' . e($ph['title']) . '</option>';
            $h .= '</select>';
        }
        $h .= '<input type="text" name="' . $name . '" value="' . e((string)$v) . '" placeholder="или ссылка на фото" class="small"></div></div>';
        return $h;
    }
    return '<input type="text" name="' . $name . '" value="' . e((string)$v) . '">';
}
?>
<h1><?= e($def['label']) ?></h1>
<p class="lead"><?= e($def['desc']) ?></p>
<form method="post" enctype="multipart/form-data" class="card form" id="sectionForm">
  <?= csrf_field() ?><input type="hidden" name="act" value="save"><input type="hidden" name="s" value="<?= e($key) ?>">
  <?php foreach ($def['fields'] as $name => $fd): $v = $val[$name] ?? ''; ?>
    <div class="field">
      <p class="field__label"><?= e($fd[1]) ?></p>
      <?php if ($fd[0] === 'list'): $sub = $fd[2]; ?>
        <div class="list" data-list="<?= e($name) ?>">
          <?php foreach ((array)$v as $i => $row): ?>
            <div class="item">
              <div class="item__fields">
                <?php foreach ($sub as $sn => $sd): ?><label><span><?= e($sd[1]) ?></span><?= field_input("f[$name][$i][$sn]", $sd, $row[$sn] ?? '', $photos) ?></label><?php endforeach; ?>
              </div>
              <div class="item__tools"><button type="button" data-up title="Выше">↑</button><button type="button" data-down title="Ниже">↓</button><button type="button" data-del title="Удалить">✕</button></div>
            </div>
          <?php endforeach; ?>
          <template>
            <div class="item">
              <div class="item__fields">
                <?php foreach ($sub as $sn => $sd): ?><label><span><?= e($sd[1]) ?></span><?= field_input("f[$name][__i__][$sn]", $sd, '', $photos) ?></label><?php endforeach; ?>
              </div>
              <div class="item__tools"><button type="button" data-up title="Выше">↑</button><button type="button" data-down title="Ниже">↓</button><button type="button" data-del title="Удалить">✕</button></div>
            </div>
          </template>
          <button type="button" class="btn btn--ghost" data-add>+ Добавить</button>
        </div>
      <?php else: ?>
        <?= field_input("f[$name]", $fd, $v, $photos) ?>
      <?php endif; ?>
      <?php if (!empty($fd[2]) && is_string($fd[2])): ?><p class="field__hint"><?= e($fd[2]) ?></p><?php endif; ?>
    </div>
  <?php endforeach; ?>
  <div class="savebar"><button class="btn">Сохранить</button><a class="btn btn--ghost" href="../#<?= $key === 'prices' ? 'prices' : 'top' ?>" target="_blank">Посмотреть на сайте</a></div>
</form>
<form method="post" class="reset" onsubmit="return confirm('Вернуть исходные тексты этого раздела? Ваши изменения в нём пропадут.')">
  <?= csrf_field() ?><input type="hidden" name="act" value="reset"><input type="hidden" name="s" value="<?= e($key) ?>">
  <button class="linkbtn">Вернуть исходные тексты раздела</button>
</form>
