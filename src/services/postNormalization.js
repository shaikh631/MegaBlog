export function toFrontendPost(post) {
    return {
        ...post,
        $id: post.slug,
        Title: post.title,
        Context: post.content,
        FeaturedImage: post.featuredImage,
        videoUrl: post.videoUrl,
        UserId: post.owner?._id ?? post.owner,
        UserName: post.owner?.fullName ?? "Unknown Author",
        $createdAt: post.createdAt,
    };
}
