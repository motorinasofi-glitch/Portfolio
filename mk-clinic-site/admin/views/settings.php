<h1>Настройки</h1>
<p class="lead">Смена пароля для входа. Логин: <b><?= e(ADMIN_LOGIN) ?></b></p>
<form method="post" class="card form narrow">
  <?= csrf_field() ?><input type="hidden" name="act" value="password">
  <label class="field"><span class="field__label">Текущий пароль</span><input type="password" name="old" required autocomplete="current-password"></label>
  <label class="field"><span class="field__label">Новый пароль (не короче 8 символов)</span><input type="password" name="p1" required minlength="8" autocomplete="new-password"></label>
  <label class="field"><span class="field__label">Новый пароль ещё раз</span><input type="password" name="p2" required minlength="8" autocomplete="new-password"></label>
  <button class="btn">Сменить пароль</button>
</form>
