const translations = {
  ar: {
    workspace:"مساحة العمل", overview:"نظرة عامة", products:"المنتجات", localMode:"وضع التشغيل المحلي",
    localNote:"بياناتك محفوظة على هذا المتصفح باستخدام Local Storage.", administrator:"مدير النظام",
    dashboard:"لوحة التحكم", welcome:"مرحباً بك في إدارة المنتجات", subtitle:"تابع مخزونك وأدر منتجاتك من مكان واحد.",
    addProduct:"إضافة منتج", totalProducts:"إجمالي المنتجات", registeredProducts:"منتج مسجل", stockUnits:"وحدات المخزون",
    unitsAvailable:"وحدة متاحة", inventoryValue:"قيمة المخزون", afterDiscountTax:"بعد الخصم والضريبة",
    lowStock:"مخزون منخفض", lessThanFive:"خمسة وحدات أو أقل", productList:"قائمة المنتجات",
    manageCatalog:"إدارة وتنظيم جميع المنتجات المسجلة.", exportCsv:"تصدير CSV", searchPlaceholder:"ابحث باسم المنتج أو التصنيف...",
    allCategories:"كل التصنيفات", newest:"الأحدث أولاً", nameAZ:"الاسم أ - ي", priceHigh:"السعر: الأعلى",
    priceLow:"السعر: الأقل", stockLow:"المخزون: الأقل", product:"المنتج", category:"التصنيف", price:"السعر",
    quantity:"الكمية", total:"الإجمالي", status:"الحالة", actions:"الإجراءات", noProducts:"لا توجد منتجات حتى الآن",
    emptyHint:"ابدأ بإضافة أول منتج إلى قائمتك.", addFirst:"إضافة أول منتج", clearAll:"حذف جميع المنتجات",
    footer:"نظام إدارة المنتجات · يعمل محلياً على جهازك", productDetails:"بيانات المنتج", addNewProduct:"إضافة منتج جديد",
    productName:"اسم المنتج *", productNameHint:"مثال: لوحة مفاتيح لاسلكية", categoryHint:"مثال: إلكترونيات",
    taxPercent:"الضريبة (%)", discountPercent:"الخصم (%)", currency:"العملة", finalUnitPrice:"السعر النهائي للوحدة",
    cancel:"إلغاء", saveProduct:"حفظ المنتج", updateProduct:"تحديث المنتج", editProduct:"تعديل المنتج",
    inStock:"متوفر", lowStockStatus:"مخزون منخفض", outStock:"نفد المخزون", confirmDelete:"هل تريد حذف هذا المنتج؟",
    confirmClear:"هل أنت متأكد من حذف جميع المنتجات؟ لا يمكن التراجع عن هذه العملية.",
    saved:"تم حفظ المنتج بنجاح", updated:"تم تحديث المنتج بنجاح", deleted:"تم حذف المنتج",
    cleared:"تم حذف جميع المنتجات", exported:"تم تصدير ملف CSV", noExport:"لا توجد بيانات لتصديرها",
    count:"منتج", filtered:"نتيجة", invalid:"يرجى إدخال بيانات صحيحة", nameRequired:"اسم المنتج مطلوب",
    noResults:"لا توجد نتائج مطابقة", currencyNote:"العملة المعروضة حسب عملة كل منتج"
  },
  en: {
    workspace:"Workspace", overview:"Overview", products:"Products", localMode:"Local mode",
    localNote:"Your data is saved in this browser using Local Storage.", administrator:"Administrator",
    dashboard:"DASHBOARD", welcome:"Welcome to Product Management", subtitle:"Track your inventory and manage products in one place.",
    addProduct:"Add Product", totalProducts:"Total Products", registeredProducts:"registered products", stockUnits:"Stock Units",
    unitsAvailable:"units available", inventoryValue:"Inventory Value", afterDiscountTax:"After discount and tax",
    lowStock:"Low Stock", lessThanFive:"Five units or less", productList:"Product List",
    manageCatalog:"Manage and organize all registered products.", exportCsv:"Export CSV", searchPlaceholder:"Search by product or category...",
    allCategories:"All Categories", newest:"Newest first", nameAZ:"Name A - Z", priceHigh:"Price: high to low",
    priceLow:"Price: low to high", stockLow:"Stock: low to high", product:"Product", category:"Category", price:"Price",
    quantity:"Quantity", total:"Total", status:"Status", actions:"Actions", noProducts:"No products yet",
    emptyHint:"Start by adding your first product.", addFirst:"Add First Product", clearAll:"Delete all products",
    footer:"Product Management System · Runs locally on your device", productDetails:"PRODUCT DETAILS", addNewProduct:"Add New Product",
    productName:"Product Name *", productNameHint:"e.g. Wireless keyboard", categoryHint:"e.g. Electronics",
    taxPercent:"Tax (%)", discountPercent:"Discount (%)", currency:"Currency", finalUnitPrice:"Final unit price",
    cancel:"Cancel", saveProduct:"Save Product", updateProduct:"Update Product", editProduct:"Edit Product",
    inStock:"In stock", lowStockStatus:"Low stock", outStock:"Out of stock", confirmDelete:"Delete this product?",
    confirmClear:"Are you sure you want to delete all products? This cannot be undone.",
    saved:"Product saved successfully", updated:"Product updated successfully", deleted:"Product deleted",
    cleared:"All products deleted", exported:"CSV file exported", noExport:"There is no data to export",
    count:"products", filtered:"results", invalid:"Please enter valid data", nameRequired:"Product name is required",
    noResults:"No matching results", currencyNote:"Displayed in each product's selected currency"
  }
};

const STORAGE_KEY = "productHub.products.v1";
let products = loadProducts();
let language = localStorage.getItem("productHub.language") || "ar";
let toastTimer;

const $ = id => document.getElementById(id);
const fields = {
  id:$("productId"), name:$("productName"), category:$("productCategory"),
  price:$("productPrice"), quantity:$("productQuantity"), tax:$("productTax"),
  discount:$("productDiscount"), currency:$("productCurrency")
};

function loadProducts(){
  try { const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); return Array.isArray(data) ? data : []; }
  catch { return []; }
}
function persist(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(products)); }
function t(key){ return translations[language][key] || key; }
function money(value,currency="EGP"){
  try { return new Intl.NumberFormat(language==="ar"?"ar-EG":"en-US",{style:"currency",currency,maximumFractionDigits:2}).format(value); }
  catch { return `${Number(value).toFixed(2)} ${currency}`; }
}
function finalUnit(p){ return Number(p.price) * (1 - Number(p.discount||0)/100) * (1 + Number(p.tax||0)/100); }
function safe(value){ return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function applyLanguage(){
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.body.classList.toggle("ltr",language==="en");
  document.querySelectorAll("[data-i18n]").forEach(el => { const key=el.dataset.i18n; el.textContent=t(key); });
  document.querySelectorAll("[data-placeholder]").forEach(el => el.placeholder=t(el.dataset.placeholder));
  $("languageBtn").textContent = language === "ar" ? "EN" : "عربي";
  $("todayDate").textContent = new Intl.DateTimeFormat(language==="ar"?"ar-EG":"en-US",{weekday:"short",day:"numeric",month:"short",year:"numeric"}).format(new Date());
  $("saveBtn").textContent = fields.id.value ? t("updateProduct") : t("saveProduct");
  render();
}
function render(){
  const query=$("searchInput").value.trim().toLowerCase();
  const category=$("categoryFilter").value;
  let list=products.filter(p => (p.name.toLowerCase().includes(query)||p.category.toLowerCase().includes(query)) && (category==="all"||p.category===category));
  const sort=$("sortSelect").value;
  if(sort==="name") list.sort((a,b)=>a.name.localeCompare(b.name));
  if(sort==="priceHigh") list.sort((a,b)=>finalUnit(b)-finalUnit(a));
  if(sort==="priceLow") list.sort((a,b)=>finalUnit(a)-finalUnit(b));
  if(sort==="stockLow") list.sort((a,b)=>a.quantity-b.quantity);
  if(sort==="newest") list.sort((a,b)=>b.createdAt-a.createdAt);
  $("totalProducts").textContent=products.length.toLocaleString(language==="ar"?"ar-EG":"en-US");
  $("stockUnits").textContent=products.reduce((s,p)=>s+Number(p.quantity),0).toLocaleString(language==="ar"?"ar-EG":"en-US");
  const totalValue=products.reduce((s,p)=>s+finalUnit(p)*Number(p.quantity),0);
  const currencies=[...new Set(products.map(p=>p.currency))];
  $("inventoryValue").textContent=currencies.length===1?money(totalValue,currencies[0]):(language==="ar"?"متعدد":"Mixed");
  $("lowStock").textContent=products.filter(p=>p.quantity<=5).length.toLocaleString(language==="ar"?"ar-EG":"en-US");
  const body=$("productTableBody");
  body.innerHTML=list.map(p=>{
    const status=p.quantity===0?["out-stock",t("outStock")]:p.quantity<=5?["low-stock-status",t("lowStockStatus")]:["in-stock",t("inStock")];
    return `<tr>
      <td><div class="product-cell"><span class="product-thumb">▣</span><div><div class="product-name">${safe(p.name)}</div><div class="product-sub">ID: ${safe(p.id.slice(-6))}</div></div></div></td>
      <td>${safe(p.category)}</td><td><span class="money">${money(finalUnit(p),p.currency)}</span></td>
      <td>${Number(p.quantity).toLocaleString(language==="ar"?"ar-EG":"en-US")}</td>
      <td><span class="money">${money(finalUnit(p)*p.quantity,p.currency)}</span></td>
      <td><span class="status ${status[0]}">${status[1]}</span></td>
      <td><div class="row-actions"><button class="action-btn" data-action="edit" data-id="${safe(p.id)}" title="${t("editProduct")}" aria-label="${t("editProduct")}">✎</button><button class="action-btn delete" data-action="delete" data-id="${safe(p.id)}" title="${t("delete")||"Delete"}" aria-label="Delete">×</button></div></td>
    </tr>`;
  }).join("");
  $("emptyState").classList.toggle("show",list.length===0);
  $("emptyState").querySelector("strong").textContent=products.length===0?t("noProducts"):t("noResults");
  $("emptyState").querySelector("p").textContent=products.length===0?t("emptyHint"):"";
  $("resultCount").textContent=`${list.length.toLocaleString(language==="ar"?"ar-EG":"en-US")} ${list.length===1?t("count"):t("count")}`;
  updateCategories();
}
function updateCategories(){
  const select=$("categoryFilter"), current=select.value;
  const cats=[...new Set(products.map(p=>p.category))].sort((a,b)=>a.localeCompare(b));
  select.innerHTML=`<option value="all">${t("allCategories")}</option>`+cats.map(c=>`<option value="${safe(c)}">${safe(c)}</option>`).join("");
  select.value=cats.includes(current)?current:"all";
}
function openModal(product=null){
  $("productForm").reset();
  fields.id.value=product?.id||"";
  fields.name.value=product?.name||"";
  fields.category.value=product?.category||"";
  fields.price.value=product?.price??"";
  fields.quantity.value=product?.quantity??"";
  fields.tax.value=product?.tax??0;
  fields.discount.value=product?.discount??0;
  fields.currency.value=product?.currency||"EGP";
  $("modalTitle").textContent=product?t("editProduct"):t("addNewProduct");
  $("saveBtn").textContent=product?t("updateProduct"):t("saveProduct");
  updatePreview();
  $("modalBackdrop").hidden=false;
  fields.name.focus();
}
function closeModal(){ $("modalBackdrop").hidden=true; $("productForm").reset(); fields.id.value=""; }
function updatePreview(){
  const price=Number(fields.price.value)||0,tax=Number(fields.tax.value)||0,discount=Number(fields.discount.value)||0;
  const result=price*(1-discount/100)*(1+tax/100);
  $("pricePreview").textContent=money(result,fields.currency.value);
}
function showToast(message){
  const el=$("toast");el.textContent=message;el.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600);
}
function saveProduct(event){
  event.preventDefault();
  const name=fields.name.value.trim(),category=fields.category.value.trim();
  const price=Number(fields.price.value),quantity=Number(fields.quantity.value),tax=Number(fields.tax.value),discount=Number(fields.discount.value);
  if(!name||!category||fields.price.value===""||fields.quantity.value===""||![price,quantity,tax,discount].every(Number.isFinite)||price<0||quantity<0||!Number.isInteger(quantity)||tax<0||tax>100||discount<0||discount>100){showToast(t("invalid"));return;}
  const id=fields.id.value;
  const item={id:id||`${Date.now()}-${Math.random().toString(16).slice(2,8)}`,name,category,price,quantity,tax,discount,currency:fields.currency.value,createdAt:id?(products.find(p=>p.id===id)?.createdAt||Date.now()):Date.now()};
  if(id){products=products.map(p=>p.id===id?item:p);showToast(t("updated"));}
  else{products.unshift(item);showToast(t("saved"));}
  persist();closeModal();render();
}
function deleteProduct(id){
  if(!confirm(t("confirmDelete")))return;
  products=products.filter(p=>p.id!==id);persist();render();showToast(t("deleted"));
}
function exportCsv(){
  if(!products.length){showToast(t("noExport"));return;}
  const headers=["Name","Category","Base Price","Quantity","Tax %","Discount %","Currency","Final Unit Price","Total Value"];
  const rows=products.map(p=>[p.name,p.category,p.price,p.quantity,p.tax,p.discount,p.currency,finalUnit(p).toFixed(2),(finalUnit(p)*p.quantity).toFixed(2)]);
  const csv=[headers,...rows].map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\r\n");
  const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8;"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="product-hub-inventory.csv";a.click();URL.revokeObjectURL(url);showToast(t("exported"));
}

$("addTopBtn").addEventListener("click",()=>openModal());
$("emptyAddBtn").addEventListener("click",()=>openModal());
$("closeModalBtn").addEventListener("click",closeModal);
$("cancelBtn").addEventListener("click",closeModal);
$("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))closeModal();});
$("productForm").addEventListener("submit",saveProduct);
["price","tax","discount"].forEach(k=>fields[k].addEventListener("input",updatePreview));
fields.currency.addEventListener("change",updatePreview);
$("searchInput").addEventListener("input",render);
$("categoryFilter").addEventListener("change",render);
$("sortSelect").addEventListener("change",render);
$("productTableBody").addEventListener("click",e=>{
  const btn=e.target.closest("button[data-action]");if(!btn)return;
  const product=products.find(p=>p.id===btn.dataset.id);if(!product)return;
  if(btn.dataset.action==="edit")openModal(product);
  if(btn.dataset.action==="delete")deleteProduct(product.id);
});
$("languageBtn").addEventListener("click",()=>{language=language==="ar"?"en":"ar";localStorage.setItem("productHub.language",language);applyLanguage();});
$("exportBtn").addEventListener("click",exportCsv);
$("clearAllBtn").addEventListener("click",()=>{
  if(!products.length)return;
  if(!confirm(t("confirmClear")))return;
  products=[];persist();render();showToast(t("cleared"));
});
$("menuBtn").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal();$("sidebar").classList.remove("open");}});
applyLanguage();
