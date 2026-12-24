window.VIATRIX_FAQ = [
['How do I book a safari?','Tell us your dates, group size and what you want to see. We send a tailored plan and quote, usually within 24 hours, then book permits, lodges, transport and guides.','booking reserve plan trip tour'],
['How can I contact Viatrix?','Call +256 754 189 883, WhatsApp +256 777 271 601 or +256 704 696 480, or email viatrixtoursandtravelco@gmail.com.','phone number email whatsapp reach talk'],
['How can I pay?','Mobile Money and bank transfer. Visa, Mastercard or PayPal where available. Cash on arrival only where agreed in advance.','payment card money method'],
['Do I need to pay a deposit?','Your quotation or invoice states the deposit, the remaining balance and its due date. You receive official invoices and receipts.','balance advance installment invoice'],
['What is the cancellation and refund policy?','Send cancellation requests through an official Viatrix channel. Charges and refunds depend on timing, confirmed services and supplier terms. Some permits or supplier payments may be non-refundable.','cancel refund money back reschedule postpone'],
['How much does a safari cost?','The price depends on your dates, group size, lodges and permits. Ask us for a quotation.','price prices rate expensive budget fee'],
['Can you arrange gorilla trekking permits?','Yes. We arrange gorilla and chimpanzee trekking permits and park fees. Book early, because permits are limited. Gorilla trekkers must be at least 15.','gorillas chimps bwindi permit age children'],
['Do you offer airport pickup?','Yes. We offer private pickup and drop-off at Entebbe International Airport, timed to your flight.','entebbe transfer arrival driver'],
['Can I hire a 4x4 vehicle?','Yes, with a driver-guide for the whole trip, or as a self-drive rental.','car vehicle rent hire self drive guide'],
['Do I need a visa or vaccinations for Uganda?','Most visitors need a visa, applied for online, and a yellow fever vaccination certificate. Check current rules before travelling, and ask a travel clinic about other vaccines and malaria.','visa passport entry yellow fever vaccine malaria health'],
['When is the best time to visit Uganda?','You can visit all year. The drier months, about June to August and December to February, are usually easiest for trekking and game viewing.','season weather month rain'],
['Which places can I visit?','Popular choices are Bwindi Impenetrable Forest, Murchison Falls, Lake Bunyonyi and Kibale Forest.','destinations parks where see'],
['Do I need travel insurance?','Comprehensive travel insurance is strongly recommended.','insurance cover safety']
].map(([question, answer, keywords]) => ({ question, answer, keywords }));
window.viatrixFaqs = (async () => {
  try {
    const B = 'https://www.gstatic.com/firebasejs/10.12.2/', A = await import(B + 'firebase-app.js'), F = await import(B + 'firebase-firestore.js');
    const db = F.getFirestore(A.getApps().length ? A.getApp() : A.initializeApp(VIATRIX.firebase));
    const mine = (await F.getDocs(F.collection(db, 'faqs'))).docs.map(d => d.data()).filter(x => x.question && x.answer);
    const own = new Set(mine.map(x => x.question.toLowerCase()));
    return [...mine, ...VIATRIX_FAQ.filter(x => !own.has(x.question.toLowerCase()))];
  } catch (e) { return VIATRIX_FAQ; }
})();
viatrixFaqs.then(list => {
  const box = document.getElementById('vx-faq'); if (!box) return;
  for (const f of list) { const d = document.createElement('details'), s = document.createElement('summary'), p = document.createElement('p'); s.textContent = f.question; p.textContent = f.answer; d.append(s, p); box.append(d); }
});
