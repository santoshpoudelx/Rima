"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BLOG_CATEGORIES, type BlogPost } from "@/lib/blogs";

export default function BlogList({ posts }: { posts: BlogPost[] }) {
  const [category, setCategory] = useState<(typeof BLOG_CATEGORIES)[number]>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCategory = category === "All" || post.category === category;
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [posts, category, query]);

  const featured = filtered.find((p) => p.featured) ?? filtered[0];
  const rest = filtered.filter((p) => p.slug !== featured?.slug);

  return (
    <div className="space-y-8">
      {/* Filter & search controls */}
      <div className="flex flex-col gap-4 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter posts by category"
        >
          {BLOG_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`inline-flex min-h-10 cursor-pointer items-center rounded-full border px-4 text-sm font-medium transition-colors ${
                  active
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                    : "border-[var(--line)] bg-transparent text-[var(--soft)] hover:border-[var(--ink)]/40 hover:text-[var(--ink)]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <label className="relative block w-full sm:w-64">
          <span className="sr-only">Search articles</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search journal..."
            className="min-h-11 w-full rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 text-sm text-[var(--ink)] placeholder:text-[var(--soft)]/70"
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] px-6 py-16 text-center">
          <p className="m-0 font-editorial text-2xl text-[var(--ink)]">
            No matching essays found.
          </p>
          <p className="mt-2 text-sm text-[var(--soft)]">
            Try clearing your search or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setQuery("");
            }}
            className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-full border border-[var(--line)] px-5 text-sm font-medium text-[var(--ink)] hover:bg-[var(--bg)]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          {/* Featured Article */}
          {featured && (
            <Link
              href={`/blogs/${featured.slug}`}
              className="group block overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] no-underline transition-all hover:border-[var(--clay)]/60 hover:shadow-[0_16px_48px_rgba(0,0,0,0.06)]"
            >
              <div
                className={`grid grid-cols-1 gap-6 bg-gradient-to-br p-6 sm:p-10 lg:grid-cols-[1.3fr_0.7fr] lg:items-end ${featured.accent}`}
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[var(--soft)]">
                    <span className="rounded-full border border-[var(--line)] bg-[var(--surface)]/80 px-3 py-1 font-mono uppercase tracking-wider text-[var(--ink)]">
                      {featured.category}
                    </span>
                    <span>{featured.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featured.readTime}</span>
                  </div>
                  <h2 className="m-0 font-editorial text-3xl font-medium leading-tight tracking-tight text-[var(--ink)] sm:text-4xl lg:text-[2.75rem]">
                    {featured.title}
                  </h2>
                  <p className="m-0 max-w-2xl text-base leading-relaxed text-[var(--soft)] sm:text-lg">
                    {featured.excerpt}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-[var(--line)]/60 pt-4 lg:flex-col lg:items-end lg:justify-end lg:border-t-0 lg:pt-0">
                  <div className="text-left lg:text-right">
                    <p className="m-0 text-sm font-semibold text-[var(--ink)]">
                      {featured.author.name}
                    </p>
                    <p className="m-0 text-xs text-[var(--soft)]">
                      {featured.author.role}
                    </p>
                  </div>
                  <span className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-sm font-medium text-[var(--bg)] transition-transform group-hover:translate-x-1">
                    Read article <span aria-hidden="true">&rarr;</span>
                  </span>
                </div>
              </div>
            </Link>
          )}

          {/* Remaining Articles Grid */}
          {rest.length > 0 && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blogs/${post.slug}`}
                  className="group flex flex-col justify-between rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-6 no-underline transition-all hover:-translate-y-0.5 hover:border-[var(--clay)]/60 hover:shadow-[0_12px_32px_rgba(0,0,0,0.05)]"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--soft)]">
                      <span className="rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 font-mono uppercase tracking-wider text-[var(--ink)]">
                        {post.category}
                      </span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3 className="m-0 font-editorial text-2xl font-medium leading-snug text-[var(--ink)] transition-colors group-hover:text-[var(--clay)]">
                      {post.title}
                    </h3>
                    <p className="m-0 text-sm leading-relaxed text-[var(--soft)] sm:text-[15px]">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[var(--line)]/60 pt-4 text-xs text-[var(--soft)]">
                    <span>{post.date}</span>
                    <span className="font-semibold text-[var(--ink)] transition-transform group-hover:translate-x-1">
                      Read &rarr;
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
