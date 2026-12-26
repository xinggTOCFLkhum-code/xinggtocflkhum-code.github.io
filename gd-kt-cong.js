/* Chỉ học viên đã đăng nhập XING.G mới mở được bài kiểm tra.
   Chưa đăng nhập thì quay về trang chính, mục Giáo trình Đương Đại, để đăng nhập.
   Muốn mở tự do cho mọi người: đổi true thành false ở dòng dưới. */
(function(){
  var CAN_DANG_NHAP=true;
  if(!CAN_DANG_NHAP||!/^https?:$/.test(location.protocol)) return;
  var ok=false; try{ ok=!!JSON.parse(localStorage.getItem("xingg-user")||"null"); }catch(e){}
  if(ok) return;
  var root=document.currentScript.src.replace(/gd-kt-cong\.js.*$/,"");
  document.documentElement.style.visibility="hidden";
  location.replace(root+"index.html#duongdai-kt");
})();
