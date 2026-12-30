export function renderProgress(progress, chapterCount) {
  const completed = progress.completedChapters.length;
  const percentage = Math.round((completed / chapterCount) * 100);
  const percent = document.querySelector("#progress-percent");
  const count = document.querySelector("#completed-count");
  const fill = document.querySelector("#progress-fill");
  const bar = document.querySelector("#progress-bar");
  if (percent) percent.textContent = `${percentage}%`;
  if (count) count.textContent = `${completed} of ${chapterCount} chapters completed`;
  if (fill) fill.style.width = `${percentage}%`;
  if (bar) bar.setAttribute("aria-valuenow", String(percentage));
}
