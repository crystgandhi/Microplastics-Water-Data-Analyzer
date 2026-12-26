function updateCalculator() {
  const groups = [['bagsWeekly','bagsSwap','bagsMass'],['bottlesWeekly','bottlesSwap','bottlesMass'],['containersWeekly','containersSwap','containersMass']];
  let totalItems=0, totalMass=0, completeMass=true;
  for (const [weeklyId,swapId,massId] of groups) {
    const weekly=Math.floor(Math.max(0,Number(document.getElementById(weeklyId).value)||0));
    if (!document.getElementById(swapId).checked) continue;
    const annual=weekly*52; totalItems+=annual;
    if (annual === 0) continue;
    const massInput=document.getElementById(massId);
    if (massInput.value.trim()==='') completeMass=false;
    else totalMass+=annual*Math.max(0,Number(massInput.value)||0)/1000;
  }
  document.getElementById('itemsAvoided').textContent=new Intl.NumberFormat().format(totalItems)+' items';
  document.getElementById('massAvoided').textContent=totalItems===0 ? 'Select a reusable swap to see an annual estimate.' : completeMass ? 'Estimated plastic mass avoided: '+new Intl.NumberFormat(undefined,{maximumFractionDigits:2}).format(totalMass)+' kg per year' : 'Add the average weight for every selected item type to estimate kilograms.';
}
document.querySelectorAll('#calculatorPanel input').forEach(input=>input.addEventListener('input',updateCalculator));
document.querySelectorAll('#calculatorPanel input[type="checkbox"]').forEach(input=>input.addEventListener('change',updateCalculator));
updateCalculator();
