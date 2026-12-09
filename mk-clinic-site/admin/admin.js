// Списки: добавить, удалить, поменять местами. Фото: предпросмотр и выбор из загруженных.
(function () {
  var uid = Date.now();
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.matches('[data-add]')) {
      var list = t.closest('.list'), tpl = list.querySelector('template');
      var html = tpl.innerHTML.replace(/__i__/g, 'n' + (uid++));
      t.insertAdjacentHTML('beforebegin', html);
      var added = t.previousElementSibling; var inp = added && added.querySelector('input,textarea'); if (inp) inp.focus();
    }
    var item = t.closest('.item');
    if (!item) return;
    if (t.matches('[data-del]') && confirm('Удалить этот пункт?')) item.remove();
    if (t.matches('[data-up]') && item.previousElementSibling && item.previousElementSibling.classList.contains('item')) item.parentNode.insertBefore(item, item.previousElementSibling);
    if (t.matches('[data-down]') && item.nextElementSibling && item.nextElementSibling.classList.contains('item')) item.parentNode.insertBefore(item.nextElementSibling, item);
  });
  document.addEventListener('change', function (e) {
    var t = e.target, box = t.closest('.imgfield');
    if (!box) return;
    var prev = box.querySelector('.imgfield__prev');
    if (t.matches('[data-preview]') && t.files[0]) prev.innerHTML = '<img src="' + URL.createObjectURL(t.files[0]) + '" alt="">';
    if (t.matches('[data-pick]') && t.value) {
      box.querySelector('input[type=text]').value = t.value;
      prev.innerHTML = '<img src="../uploads/' + t.value + '" alt="">';
    }
  });
  // Предупреждение, если ушли со страницы, не сохранив
  var form = document.getElementById('sectionForm'), dirty = false;
  if (form) {
    form.addEventListener('input', function () { dirty = true; });
    form.addEventListener('submit', function () { dirty = false; });
    window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  }
})();
