// Cars → Compare
// Filters only cars-compare posts from the shared comparisons file
// Matches navbar structure: Cars > Compare
import comparisonsPosts from "../reviews/comparisons.js";

const carsComparePosts = comparisonsPosts.filter(
  (post) => post.category === "cars-compare"
);

export default carsComparePosts;
