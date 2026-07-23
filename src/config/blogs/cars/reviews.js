// Cars → Reviews
// Filters only cars-reviews posts from the shared vehicle reviews file
// Matches navbar structure: Cars > Reviews
import vehicleReviewsPosts from "../reviews/vehicle-reviews.js";

const carsReviewsPosts = vehicleReviewsPosts.filter(
  (post) => post.category === "cars-reviews"
);

export default carsReviewsPosts;
