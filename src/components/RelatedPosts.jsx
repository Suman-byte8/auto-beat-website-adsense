import { getRelatedPosts } from "../config/blogData";
import { getCategory } from "../config/taxonomy";
import BlogCard from "./BlogCard";
import SectionHeading from "./SectionHeading";

export default function RelatedPosts({ post, limit = 3 }) {
  const related = getRelatedPosts(post, limit);
  if (related.length === 0) return null;
  const category = getCategory(post.category);

  return (
    <section className="mt-16">
      <SectionHeading title="Keep reading" eyebrow="Related stories" href={category?.path} linkLabel={`More ${category?.label || ""}`} />
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((relatedPost) => (
          <BlogCard key={relatedPost.slug} post={relatedPost} showExcerpt={false} />
        ))}
      </div>
    </section>
  );
}
