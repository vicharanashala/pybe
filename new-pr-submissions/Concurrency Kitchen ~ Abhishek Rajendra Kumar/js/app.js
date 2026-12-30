import { initializeNavigation } from "./navigation.js";
import { initializeCourse } from "./course.js";

const chapterModules = [
  () => import("./chapters/chapter-01.js"),
  () => import("./chapters/chapter-02.js"),
  () => import("./chapters/chapter-03.js"),
  () => import("./chapters/chapter-04.js"),
  () => import("./chapters/chapter-05.js"),
  () => import("./chapters/chapter-06.js"),
  () => import("./chapters/chapter-07.js"),
  () => import("./chapters/chapter-08.js"),
  () => import("./chapters/chapter-09.js"),
  () => import("./chapters/chapter-10.js"),
];

document.addEventListener("DOMContentLoaded", async () => {
  initializeNavigation();
  await initializeCourse(chapterModules);
});
