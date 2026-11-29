(() => {
  const figure = document.querySelector('[data-venus-relief]');
  if (!figure) return;

  const input = figure.querySelector('input[type="range"]');
  const profile = figure.querySelector('[data-relief-profile]');
  const bracket = figure.querySelector('[data-relief-bracket]');
  const factor = figure.querySelector('[data-relief-factor]');
  const reading = figure.querySelector('[data-lab-readout]');
  const pixelsPerKm = 1.7;
  const heightKm = 5;
  const plainY = 150;

  function drawRelief() {
    const scale = input.valueAsNumber;
    const summitY = plainY - heightKm * pixelsPerKm * scale;
    profile.setAttribute('transform', `translate(30 ${plainY}) scale(${pixelsPerKm} ${-pixelsPerKm * scale})`);
    bracket.setAttribute('d', `M249.3 ${summitY}V${plainY}M244.3 ${summitY}h10m-10 ${plainY - summitY}h10`);
    factor.textContent = `${scale}× vertical`;
    input.setAttribute('aria-valuetext', `${scale} ${scale === 1 ? 'time' : 'times'}`);
    if (scale === 1) {
      reading.textContent = 'At 1×, a kilometre is the same length on either axis. A 5 km rise looks shallow across this 200 km stretch of terrain.';
      return;
    }
    reading.textContent = `At ${scale}× vertical scale, 5 km of relief fills the same space on the page as ${heightKm * scale} km horizontally.` +
      (scale === 10 ? ' NASA used this exaggeration for the perspective above.' : ' The summit stays 5 km above the plain.');
  }

  input.addEventListener('input', drawRelief);
  drawRelief();
  figure.querySelector('fieldset').hidden = false;
})();
