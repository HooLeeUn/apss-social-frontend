import { productionGenres } from "../genres";
import { isGroupNotification } from "../directed-presentation";
import { ApiError, apiFetch } from "../api";
import { normalizeNotificationRoutingFields } from "../notification-routing-fields";
import { normalizeMovie, parseMovieList, resolveMovieDisplayTitle, resolveMovieSecondaryTitle } from "../movies";
import { favoriteMoviesMock } from "./mocks";
import {
  FavoriteMovie,
  PaginatedSocialActivity,
  ProfileFeedActivityResponseItem,
  PaginatedMyMessages,
  PaginatedUserSearchResults,
  SocialActivityItem,
  SocialActivityScope,
  MyMessageItem,
  SocialUser,
  FriendshipStatus,
  FriendRequest,
  FavoriteMovieSearchResult,
  UserMovieRecommendation,
  MyMessagesSummary,
  MyNotificationsSummary,
  MyNotificationItem,
  NotificationContext,
  NotificationTargetTab,
} from "./types";

const PROFILE_FAVORITES_ENDPOINT = "/profile/favorites/";
const PROFILE_FEED_ACTIVITY_ENDPOINT = process.env.NEXT_PUBLIC_PROFILE_FEED_ACTIVITY_ENDPOINT || "/profile-feed/activity/";
const PROFILE_ME_ENDPOINT = process.env.NEXT_PUBLIC_PROFILE_ME_ENDPOINT || "/me/";
const PROFILE_USER_ENDPOINT_TEMPLATE = process.env.NEXT_PUBLIC_PROFILE_USER_ENDPOINT_TEMPLATE || "/users/{username}/";
const PROFILE_PUBLIC_USER_ENDPOINT_TEMPLATE =
  process.env.NEXT_PUBLIC_PROFILE_PUBLIC_USER_ENDPOINT_TEMPLATE || "/profile/{username}/";
const PROFILE_USER_FAVORITES_ENDPOINT_TEMPLATE =
  process.env.NEXT_PUBLIC_PROFILE_USER_FAVORITES_ENDPOINT_TEMPLATE || "/users/{username}/favorites/";
const PROFILE_USER_FRIENDS_ENDPOINT_TEMPLATE =
  process.env.NEXT_PUBLIC_PROFILE_USER_FRIENDS_ENDPOINT_TEMPLATE || "/users/{username}/friends/";
const PROFILE_SOCIAL_USER_FRIENDS_ENDPOINT_TEMPLATE =
  process.env.NEXT_PUBLIC_SOCIAL_USER_FRIENDS_ENDPOINT_TEMPLATE || "/social/friends/{username}/";
const PROFILE_ME_FOLLOWING_ENDPOINT = process.env.NEXT_PUBLIC_PROFILE_ME_FOLLOWING_ENDPOINT || "/me/following/";
const PROFILE_LEGACY_ME_FOLLOWING_ENDPOINT = "/users/me/following/";
const PROFILE_USER_FOLLOWING_ENDPOINT_TEMPLATE =
  process.env.NEXT_PUBLIC_PROFILE_USER_FOLLOWING_ENDPOINT_TEMPLATE || "/users/{username}/following/";
const PROFILE_FRIENDS_ENDPOINT = process.env.NEXT_PUBLIC_SOCIAL_FRIENDS_ENDPOINT || "/social/friends/";
const PROFILE_USER_ACTIVITY_ENDPOINT_TEMPLATE =
  process.env.NEXT_PUBLIC_PROFILE_USER_ACTIVITY_ENDPOINT_TEMPLATE || "/users/{username}/activity/";
const PROFILE_ME_MESSAGES_ENDPOINT = process.env.NEXT_PUBLIC_PROFILE_ME_MESSAGES_ENDPOINT || "/me/messages/";
const PROFILE_ME_MESSAGES_PAGINATED_ENDPOINT = `${PROFILE_ME_MESSAGES_ENDPOINT}${PROFILE_ME_MESSAGES_ENDPOINT.includes("?") ? "&" : "?"}paginated=1`;
const PROFILE_ME_MESSAGES_SUMMARY_ENDPOINT = process.env.NEXT_PUBLIC_PROFILE_ME_MESSAGES_SUMMARY_ENDPOINT || "/me/messages/summary/";
const PROFILE_ME_MESSAGES_MARK_AS_READ_ENDPOINT =
  process.env.NEXT_PUBLIC_PROFILE_ME_MESSAGES_MARK_AS_READ_ENDPOINT || "/me/messages/mark-as-read/";
const PROFILE_USER_MOVIE_RECOMMENDATIONS_ENDPOINT_TEMPLATE =
  process.env.NEXT_PUBLIC_PROFILE_USER_MOVIE_RECOMMENDATIONS_ENDPOINT_TEMPLATE || "/users/{username}/movie-recommendations/";
const PROFILE_USER_SEARCH_ENDPOINT = normalizeApiEndpoint(
  process.env.NEXT_PUBLIC_PROFILE_USER_SEARCH_ENDPOINT || "/api/users/search/",
);
function normalizeApiEndpoint(endpoint: string): string {
  if (!endpoint) return endpoint;
  return endpoint.startsWith("/api/") ? endpoint.slice(4) : endpoint;
}

const PROFILE_ME_NOTIFICATIONS_ENDPOINT = normalizeApiEndpoint(
  process.env.NEXT_PUBLIC_PROFILE_ME_NOTIFICATIONS_ENDPOINT || "/me/notifications/",
);
const NOTIFICATIONS_MARK_ALL_READ_ENDPOINT =
  normalizeApiEndpoint(process.env.NEXT_PUBLIC_NOTIFICATIONS_MARK_ALL_READ_ENDPOINT || "/notifications/mark-all-read/");
const NOTIFICATIONS_MARK_READ_BATCH_ENDPOINT =
  normalizeApiEndpoint(process.env.NEXT_PUBLIC_NOTIFICATIONS_MARK_READ_BATCH_ENDPOINT || "/notifications/mark-read-batch/");
const NOTIFICATIONS_MARK_CONTEXT_READ_ENDPOINT =
  normalizeApiEndpoint(process.env.NEXT_PUBLIC_NOTIFICATIONS_MARK_CONTEXT_READ_ENDPOINT || "/notifications/mark-context-read/");

const USER_FOLLOW_ENDPOINT_TEMPLATE = normalizeApiEndpoint("/api/users/{username}/follow/");
const USER_FRIEND_REQUEST_ENDPOINT_TEMPLATE = normalizeApiEndpoint("/api/users/{username}/friend-request/");
const ME_FRIEND_REQUESTS_ENDPOINT = normalizeApiEndpoint("/api/me/friend-requests/");
const FRIENDSHIP_ACCEPT_ENDPOINT_TEMPLATE = normalizeApiEndpoint("/api/friendships/{id}/accept/");
const FRIENDSHIP_REJECT_ENDPOINT_TEMPLATE = normalizeApiEndpoint("/api/friendships/{id}/reject/");
const FRIENDSHIP_DELETE_ENDPOINT_TEMPLATE = normalizeApiEndpoint("/api/friendships/{id}/");

function sortUsersByFollowersDesc(users: SocialUser[]): SocialUser[] {
  return [...users].sort((a, b) => (b.followersCount ?? 0) - (a.followersCount ?? 0));
}

function withArtificialDelay<T>(payload: T, delayMs = 240): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(payload), delayMs);
  });
}

function toRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
}

function toNumberOrNull(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function toNonNegativeInteger(value: unknown): number {
  const numeric = toNumberOrNull(value);
  if (numeric === null) return 0;

  const normalized = Math.round(numeric);
  return normalized > 0 ? normalized : 0;
}

function isTrueValue(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    const normalized = value.trim().toLocaleLowerCase();
    return normalized === "true" || normalized === "1" || normalized === "yes" || normalized === "si" || normalized === "sí";
  }
  return false;
}

function toBooleanOrNull(value: unknown): boolean | null {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (["true", "1", "yes", "si", "sí"].includes(normalized)) return true;
    if (["false", "0", "no"].includes(normalized)) return false;
  }
  if (typeof value === "number") {
    if (value === 1) return true;
    if (value === 0) return false;
  }
  return null;
}

function normalizeProfileVisibility(value: unknown): "public" | "private" | null {
  if (typeof value === "boolean") return value ? "public" : "private";
  if (typeof value !== "string") return null;

  const normalized = value.trim().toLocaleLowerCase();
  if (["public", "público", "publico"].includes(normalized)) return "public";
  if (["private", "privado"].includes(normalized)) return "private";

  return null;
}

function normalizeFriendshipStatus(value: unknown): FriendshipStatus | null {
  const normalized = safeTrim(value)?.toLocaleLowerCase();
  if (!normalized) return null;
  if (["none", "sent_pending", "received_pending", "friends", "self"].includes(normalized)) {
    return normalized as FriendshipStatus;
  }
  return null;
}

function pickFirst<T>(...values: (T | null | undefined)[]): T | null {
  for (const value of values) {
    if (value !== null && value !== undefined) return value;
  }

  return null;
}

function safeTrim(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : null;
}

function normalizeReleaseYear(value: unknown): string | null {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return safeTrim(value);
}

function normalizeOptionalId(value: unknown): string | null {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return safeTrim(value);
}

const FALLBACK_NOTIFICATION_ID_PREFIX = "notification-";

function normalizeNotificationId(value: unknown): string | number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Number.isInteger(value) ? value : null;
  }

  const normalized = safeTrim(value);
  if (!normalized) return null;
  if (normalized.startsWith(FALLBACK_NOTIFICATION_ID_PREFIX)) return null;
  if (/^\d+$/.test(normalized)) return normalized;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(normalized)) return normalized;
  return /^[A-Za-z0-9][A-Za-z0-9:_-]{1,127}$/.test(normalized) ? normalized : null;
}

export function isRealNotificationId(value: unknown): value is string | number {
  return normalizeNotificationId(value) !== null;
}

function toNotificationMovieId(record: Record<string, unknown>): string | number | null {
  const objectRecord = toRecord(record.object);
  const movieRecord = toRecord(objectRecord?.movie) ?? toRecord(record.movie);
  const rawMovieId = pickFirst(movieRecord?.id, movieRecord?.movie_id, objectRecord?.movie_id, record.movie_id);

  if (typeof rawMovieId === "number" && Number.isFinite(rawMovieId)) return rawMovieId;
  const movieIdAsString = safeTrim(rawMovieId);
  return movieIdAsString || null;
}

function extractMovieInfo(rawFavorite: Record<string, unknown>, options?: { forVisitedProfile?: boolean }): FavoriteMovie {
  const nestedMovie = toRecord(rawFavorite.movie) ?? rawFavorite;
  const slot = toNumberOrNull(pickFirst(rawFavorite.slot, rawFavorite.position, rawFavorite.index, nestedMovie.slot)) ?? 1;
  const id = pickFirst(nestedMovie.id, nestedMovie.movie_id, rawFavorite.movie_id, `slot-${slot}`);

  const titleSpanish = typeof nestedMovie.title_spanish === "string" ? nestedMovie.title_spanish : null;
  const titleEnglish = typeof nestedMovie.title_english === "string" ? nestedMovie.title_english : null;
  const title = resolveMovieDisplayTitle(rawFavorite, nestedMovie);
  const displaySecondaryTitle = resolveMovieSecondaryTitle(title, rawFavorite, nestedMovie);

  const yearCandidate = pickFirst(nestedMovie.release_year, nestedMovie.year, nestedMovie.release_date);
  const year = typeof yearCandidate === "string" ? yearCandidate.slice(0, 4) : toNumberOrNull(yearCandidate)?.toString() || "-";

  const genreValue = pickFirst(nestedMovie.genre, nestedMovie.genres, rawFavorite.genre);
  const genre = productionGenres(genreValue).join(", ") || "-";

  const typeValue = pickFirst(nestedMovie.type, nestedMovie.content_type, rawFavorite.type);
  const type = typeof typeValue === "string" && typeValue.trim() !== "" ? typeValue : "-";

  const visitedOwnerRating = toNumberOrNull(
    pickFirst(
      nestedMovie.visited_owner_rating,
      nestedMovie.profile_owner_rating,
      nestedMovie.owner_rating,
      rawFavorite.visited_owner_rating,
      rawFavorite.profile_owner_rating,
      rawFavorite.owner_rating,
    ),
  );
  const visitedFollowingAvgRating = toNumberOrNull(
    pickFirst(
      nestedMovie.visited_following_avg_rating,
      nestedMovie.profile_following_avg_rating,
      nestedMovie.owner_following_avg_rating,
      rawFavorite.visited_following_avg_rating,
      rawFavorite.profile_following_avg_rating,
      rawFavorite.owner_following_avg_rating,
    ),
  );
  const visitedFollowingRatingsCount = toNonNegativeInteger(
    pickFirst(
      nestedMovie.visited_following_ratings_count,
      nestedMovie.profile_following_ratings_count,
      nestedMovie.owner_following_ratings_count,
      rawFavorite.visited_following_ratings_count,
      rawFavorite.profile_following_ratings_count,
      rawFavorite.owner_following_ratings_count,
    ),
  );
  const followingRatingDefault = toNumberOrNull(
    pickFirst(nestedMovie.following_avg_rating, nestedMovie.following_rating, rawFavorite.following_rating),
  );
  const followingRatingsCountDefault = toNonNegativeInteger(
    pickFirst(nestedMovie.following_ratings_count, nestedMovie.following_rating_count, rawFavorite.following_ratings_count),
  );
  const myRatingDefault = toNumberOrNull(pickFirst(nestedMovie.my_rating, rawFavorite.my_rating));
  const useVisitedPerspective = Boolean(options?.forVisitedProfile);

  return {
    id: String(id),
    slot,
    title,
    displaySecondaryTitle,
    titleSpanish,
    titleEnglish,
    year,
    genre,
    type,
    posterUrl:
      (pickFirst(
        nestedMovie.image,
        nestedMovie.poster,
        nestedMovie.poster_url,
        nestedMovie.image_url,
        rawFavorite.poster_url,
      ) as string | null) || null,
    generalRating: toNumberOrNull(pickFirst(nestedMovie.display_rating, nestedMovie.general_rating, rawFavorite.general_rating)),
    followingRating: useVisitedPerspective ? (visitedFollowingAvgRating ?? followingRatingDefault) : followingRatingDefault,
    followingRatingsCount: useVisitedPerspective
      ? (visitedFollowingRatingsCount || followingRatingsCountDefault)
      : followingRatingsCountDefault,
    myRating: useVisitedPerspective ? (visitedOwnerRating ?? myRatingDefault) : myRatingDefault,
    visitedOwnerRating,
    visitedFollowingAvgRating,
    visitedFollowingRatingsCount,
  };
}

function parseFavorites(payload: unknown, options?: { forVisitedProfile?: boolean }): FavoriteMovie[] {
  const asRecord = toRecord(payload);
  const dataRecord = toRecord(asRecord?.data);
  const unwrapCollection = (value: unknown): unknown[] => {
    if (Array.isArray(value)) return value;

    const record = toRecord(value);
    if (!record) return [];

    const nested =
      pickFirst(
        record.results,
        record.items,
        record.favorites,
        record.favorite_movies,
        record.top_favorites,
        record.top_movies,
      ) ?? null;

    if (Array.isArray(nested)) return nested;

    const nestedRecord = toRecord(nested);
    if (!nestedRecord) return [];

    return Object.values(nestedRecord).filter((item) => toRecord(item));
  };

  const source = unwrapCollection(
    pickFirst(
      payload,
      asRecord?.results,
      asRecord?.items,
      asRecord?.favorites,
      asRecord?.favorite_movies,
      asRecord?.top_favorites,
      asRecord?.top_movies,
      dataRecord?.results,
      dataRecord?.items,
      dataRecord?.favorites,
      dataRecord?.favorite_movies,
      dataRecord?.top_favorites,
      dataRecord?.top_movies,
    ),
  );

  return source
    .map((item) => toRecord(item))
    .filter((item): item is Record<string, unknown> => Boolean(item))
    .map((item) => extractMovieInfo(item, options));
}

function toStringOrNull(value: unknown): string | null {
  return safeTrim(value);
}

function resolveFollowersCount(candidate: Record<string, unknown>): number | null {
  const stats = toRecord(candidate.stats);
  const socialStats = toRecord(candidate.social_stats);
  const profile = toRecord(candidate.profile);
  const nestedUser =
    toRecord(candidate.user) ||
    toRecord(candidate.following) ||
    toRecord(candidate.followed) ||
    toRecord(candidate.followed_user) ||
    toRecord(candidate.target_user);
  const nestedStats = toRecord(nestedUser?.stats);
  const nestedSocialStats = toRecord(nestedUser?.social_stats);
  const nestedProfile = toRecord(nestedUser?.profile);

  const value = toNumberOrNull(
    pickFirst(
      candidate.followers_count,
      candidate.followersCount,
      candidate.follower_count,
      candidate.followerCount,
      candidate.total_followers,
      candidate.totalFollowers,
      candidate.followers,
      stats?.followers_count,
      stats?.followersCount,
      stats?.follower_count,
      stats?.followerCount,
      socialStats?.followers_count,
      socialStats?.followersCount,
      socialStats?.follower_count,
      socialStats?.followerCount,
      profile?.followers_count,
      profile?.followersCount,
      profile?.follower_count,
      profile?.followerCount,
      nestedUser?.followers_count,
      nestedUser?.followersCount,
      nestedUser?.follower_count,
      nestedUser?.followerCount,
      nestedUser?.followers,
      nestedStats?.followers_count,
      nestedStats?.followersCount,
      nestedStats?.follower_count,
      nestedStats?.followerCount,
      nestedSocialStats?.followers_count,
      nestedSocialStats?.followersCount,
      nestedSocialStats?.follower_count,
      nestedSocialStats?.followerCount,
      nestedProfile?.followers_count,
      nestedProfile?.followersCount,
      nestedProfile?.follower_count,
      nestedProfile?.followerCount,
    ),
  );

  return value === null ? null : toNonNegativeInteger(value);
}

function getDisplayMovieTitle(movie: ProfileFeedActivityResponseItem["movie"]): string {
  return resolveMovieDisplayTitle(movie);
}

function toActivityItem(item: ProfileFeedActivityResponseItem): SocialActivityItem {
  const activityRecord = item as unknown as Record<string, unknown>;
  const actor = toRecord(item.actor) ?? {};
  const payload = toRecord(item.payload) ?? {};
  const movie = toRecord(item.movie) ?? {};
  const normalizedActivityType =
    safeTrim(
      pickFirst(
        item.activity_type,
        activityRecord.activity_type,
        activityRecord.type,
      ),
    )?.toLocaleLowerCase() || "";
  const isPublicCommentType = normalizedActivityType === "public_comment";
  const isPublicReactionType =
    normalizedActivityType === "public_comment_reaction" ||
    normalizedActivityType === "public_comment_like" ||
    normalizedActivityType === "public_comment_dislike";
  const isVideoCreatedType = normalizedActivityType === "video_reaction_created";
  const isVideoGivenType = normalizedActivityType === "video_reaction_given";
  const isVideoReceivedType = normalizedActivityType === "video_reaction_received";
  const isVideoReceivedSummaryType = normalizedActivityType === "video_reactions_received_summary";
  const isCommentReceivedSummaryType = normalizedActivityType === "comment_reactions_received_summary";
  const isReceivedSummaryType = isVideoReceivedSummaryType || isCommentReceivedSummaryType;
  const isVideoReactionType = isVideoGivenType || isVideoReceivedType;
  const isPrivateType =
    normalizedActivityType === "private_message" ||
    normalizedActivityType === "directed_comment" ||
    normalizedActivityType === "directed_comment_reaction" ||
    normalizedActivityType === "directed_comment_like" ||
    normalizedActivityType === "directed_comment_dislike" ||
    normalizedActivityType === "private_comment_reaction";
  const payloadCommentType = safeTrim(pickFirst(payload.comment_type, payload.type, payload.comment_scope))?.toLocaleLowerCase();
  const hasPrivatePayloadCommentType = payloadCommentType === "directed" || payloadCommentType === "private";
  const isDirectedComment =
    isPrivateType || hasPrivatePayloadCommentType || isTrueValue(payload.is_directed);
  const isReactionType =
    isPublicReactionType ||
    isVideoReactionType || isReceivedSummaryType ||
    normalizedActivityType.includes("comment_like") ||
    normalizedActivityType.includes("comment_dislike");
  const normalizedReactionValue = safeTrim(
    pickFirst(
      item.reaction_type,
      payload.reaction_value,
      payload.reactionValue,
      payload.reaction_type,
      payload.reactionType,
      activityRecord.reaction_value,
      activityRecord.reaction_type,
      payload.reaction,
      payload.value,
    ),
  )?.toLocaleLowerCase();
  const reactionValue: "like" | "dislike" | undefined =
    normalizedReactionValue === "like" || normalizedReactionValue === "thumbs_up"
      ? "like"
      : normalizedReactionValue === "dislike" || normalizedReactionValue === "thumbs_down"
        ? "dislike"
        : undefined;
  const isDislikeReaction =
    normalizedActivityType === "public_comment_dislike" ||
    normalizedActivityType === "directed_comment_dislike" ||
    reactionValue === "dislike" ||
    normalizedActivityType.includes("dislike");
  const isPrivateReaction =
    isPrivateType ||
    hasPrivatePayloadCommentType ||
    isTrueValue(payload.is_directed);
  const score = toNumberOrNull(pickFirst(payload.score, activityRecord.score, movie.my_rating));
  const commentText = toStringOrNull(
    pickFirst(payload.comment_text, payload.content, payload.text, activityRecord.comment_text),
  );
  // For public_comment_reaction this is the original comment, not the reaction.
  // Do not derive it from activity, reaction, actor, target-user, or movie ids.
  const commentId = item.comment_id ?? (payload.comment_id as string | number | null | undefined) ?? null;
  const actorUserId = toStringOrNull(pickFirst(
    actor.id,
    actor.user_id,
    activityRecord.actor_id,
    activityRecord.actor_user_id,
    payload.actor_id,
    payload.actor_user_id,
  ));
  const likedCommentSnippet = toStringOrNull(
    pickFirst(payload.comment_excerpt, activityRecord.comment_text, payload.content, payload.text),
  );
  const likedCommentAuthor = toRecord(pickFirst(payload.comment_author, activityRecord.comment_author));
  const likedCommentAuthorUsername = toStringOrNull(likedCommentAuthor?.username);
  const videoOwner = toRecord(pickFirst(payload.video_owner, payload.video_author, payload.owner, payload.target_user));
  const videoOwnerUsername = toStringOrNull(
    typeof payload.video_owner === "string"
      ? payload.video_owner
      : pickFirst(videoOwner?.username, payload.video_owner_username, payload.video_author_username, payload.target_username),
  );
  const videoLikesCount = toNumberOrNull(pickFirst(payload.likes_count, activityRecord.likes_count));
  const videoDislikesCount = toNumberOrNull(pickFirst(payload.dislikes_count, activityRecord.dislikes_count));
  const toSummaryUsers = (value: unknown) => (Array.isArray(value) ? value : []).flatMap((entry) => {
    const user = toRecord(entry);
    const username = toStringOrNull(user?.username);
    if (!user || !username) return [];
    return [{
      id: String(pickFirst(user.id, username)),
      username,
      avatarUrl: toStringOrNull(pickFirst(user.avatar, user.avatar_url)),
    }];
  });
  const usersWhoLiked = toSummaryUsers(payload.users_who_liked);
  const usersWhoDisliked = toSummaryUsers(payload.users_who_disliked);
  const latestReactionAt = toStringOrNull(payload.latest_reaction_at);
  const objectCreatedAt = toStringOrNull(payload.object_created_at);
  const videoMyReactionValue = safeTrim(pickFirst(payload.my_reaction, activityRecord.my_reaction))?.toLocaleLowerCase();
  const videoMyReaction = videoMyReactionValue === "like" || videoMyReactionValue === "dislike" ? videoMyReactionValue : null;
  const reactionActor = toRecord(payload.actor);
  const reactionActorUsername = toStringOrNull(pickFirst(reactionActor?.username, actor.username));
  const reactionId = item.reaction_id ?? (payload.reaction_id as string | number | null | undefined) ?? null;
  const isGivenReaction = isVideoGivenType || isTrueValue(
    pickFirst(payload.is_given_reaction, payload.isGivenReaction, activityRecord.is_given_reaction, activityRecord.isGivenReaction),
  );
  const isReceivedReaction = isVideoReceivedType || isReceivedSummaryType || isTrueValue(
    pickFirst(
      payload.is_received_reaction,
      payload.isReceivedReaction,
      activityRecord.is_received_reaction,
      activityRecord.isReceivedReaction,
    ),
  );
  const directedTargetUser = toRecord(payload.target_user);
  const directedCommentTargetUsername = toStringOrNull(
    typeof payload.target_user === "string" ? payload.target_user : directedTargetUser?.username,
  );

  const movieType = toStringOrNull(movie.type);
  const movieGenre = toStringOrNull(movie.genre) || undefined;
  const generalRating = toNumberOrNull(movie.display_rating);
  const followingRating = toNumberOrNull(pickFirst(movie.following_avg_rating, movie.following_rating));
  const followingRatingsCount = toNonNegativeInteger(pickFirst(movie.following_ratings_count, movie.following_rating_count));
  const myRating = toNumberOrNull(movie.my_rating);
  const interactionType: SocialActivityItem["interactionType"] =
    normalizedActivityType === "rating"
      ? "rating"
      : isPublicCommentType || normalizedActivityType === "directed_comment" || normalizedActivityType === "private_message"
        ? "comment"
        : isVideoCreatedType
          ? "comment"
        : isReactionType
          ? reactionValue === "like"
            ? "like"
            : isDislikeReaction
            ? "dislike"
            : "like"
          : normalizedActivityType === "public_comment_dislike"
            ? "dislike"
            : "like";
  const scope: NotificationTargetTab = isPublicCommentType || isPublicReactionType
    ? "activity"
    : isDirectedComment || (isReactionType && isPrivateReaction)
      ? "private_inbox"
      : "activity";

  return {
    id: item.id,
    activityType: normalizedActivityType || undefined,
    user: {
      id: actorUserId ?? `actor-${item.id}`,
      username: toStringOrNull(actor.username) || "usuario",
      displayName: toStringOrNull(actor.display_name),
      avatarUrl: toStringOrNull(actor.avatar),
      followersCount: 0,
    },
    userDisplayName: toStringOrNull(actor.display_name),
    movieTitle: getDisplayMovieTitle(movie as unknown as ProfileFeedActivityResponseItem["movie"]) || "Título desconocido",
    movieTitleSpanish: toStringOrNull(movie.title_spanish),
    movieTitleEnglish: toStringOrNull(movie.title_english),
    movieSecondaryTitle: null,
    movieYear: toNumberOrNull(movie.release_year),
    movieId: pickFirst(movie.id, `movie-${item.id}`) as number | string,
    moviePosterUrl: (pickFirst(movie.image, movie.poster, movie.poster_url, movie.image_url) as string | null) ?? null,
    movieType: movieType ?? undefined,
    movieGenre,
    generalRating: generalRating ?? undefined,
    followingRating: followingRating ?? undefined,
    followingRatingsCount: followingRatingsCount > 0 ? followingRatingsCount : undefined,
    myRating: myRating ?? undefined,
    createdAt: item.created_at,
    activityAt: toStringOrNull(pickFirst(activityRecord.activity_at, item.activity_at)),
    updatedAt: toStringOrNull(pickFirst(activityRecord.updated_at, item.updated_at)),
    interactionType,
    isDirectedComment: isDirectedComment || undefined,
    directedCommentTargetUsername: directedCommentTargetUsername ?? undefined,
    ratingValue: score ?? undefined,
    commentText: commentText ?? undefined,
    likedCommentSnippet: likedCommentSnippet ?? undefined,
    likedCommentAuthorUsername: likedCommentAuthorUsername ?? undefined,
    reactionActorUsername: reactionActorUsername ?? undefined,
    commentId,
    commentLikesCount: videoLikesCount ?? 0,
    commentDislikesCount: videoDislikesCount ?? 0,
    commentMyReaction: videoMyReaction,
    reactionId,
    reactionType: reactionValue ?? null,
    actorId: actorUserId ?? undefined,
    isGivenReaction: isReactionType ? isGivenReaction : undefined,
    isReceivedReaction: isReactionType ? isReceivedReaction : undefined,
    scope,
    reactionScope:
      interactionType === "like" || interactionType === "dislike"
        ? isPublicReactionType
          ? "public"
          : isPrivateReaction
            ? "private"
            : "public"
        : undefined,
    reactionValue: interactionType === "like" || interactionType === "dislike" ? interactionType : undefined,
    videoCommentId: normalizeOptionalId(pickFirst(payload.video_comment_id, payload.videoCommentId)) ?? undefined,
    videoUrl: toStringOrNull(pickFirst(payload.video_url, payload.videoUrl)) ?? undefined,
    videoOwnerUsername: videoOwnerUsername ?? undefined,
    videoLikesCount: videoLikesCount ?? undefined,
    videoDislikesCount: videoDislikesCount ?? undefined,
    videoMyReaction,
    likesCount: isReceivedSummaryType ? (videoLikesCount ?? 0) : undefined,
    dislikesCount: isReceivedSummaryType ? (videoDislikesCount ?? 0) : undefined,
    usersWhoLiked: isReceivedSummaryType ? usersWhoLiked : undefined,
    usersWhoDisliked: isReceivedSummaryType ? usersWhoDisliked : undefined,
    latestReactionAt: isReceivedSummaryType ? latestReactionAt : undefined,
    objectCreatedAt: isReceivedSummaryType ? objectCreatedAt : undefined,
  };
}

function parseSocialActivity(payload: unknown): PaginatedSocialActivity {
  const root = toRecord(payload);
  const data = toRecord(root?.data);
  const results = Array.isArray(payload)
    ? payload
    : Array.isArray(root?.results)
      ? root.results
      : Array.isArray(root?.items)
        ? root.items
        : Array.isArray(root?.activity)
          ? root.activity
          : Array.isArray(root?.activities)
            ? root.activities
            : Array.isArray(data?.results)
              ? data.results
              : Array.isArray(data?.items)
                ? data.items
                : Array.isArray(data?.activity)
                  ? data.activity
                  : Array.isArray(data?.activities)
                    ? data.activities
                    : [];
  const mapped = results
    .map((item) => toRecord(item))
    .filter((item): item is Record<string, unknown> => Boolean(item))
    .map((item) => toActivityItem(item as unknown as ProfileFeedActivityResponseItem));

  return {
    // The activity endpoint is authoritative for chronology; retain its exact order.
    items: mapped,
    next: typeof root?.next === "string" ? root.next : null,
  };
}

interface MyMessageApiSender {
  id?: number | string;
  username?: string | null;
  avatar?: string | null;
  restricted_current_user?: boolean | null;
}

interface MyMessageApiMovie {
  id?: number | string;
  image?: string | null;
  title_spanish?: string | null;
  title_english?: string | null;
  type?: string | null;
  genre?: string | null;
}

interface MyMessageApiItem {
  id?: number | string;
  message_id?: number | string;
  comment_id?: number | string;
  body?: string | null;
  content?: string | null;
  text?: string | null;
  comment?: string | null;
  message?: string | null;
  created_at?: string | null;
  direction?: string | null;
  activity_type?: string | null;
  event_type?: string | null;
  type?: string | null;
  movie_id?: number | string | null;
  is_sent?: boolean | null;
  likes_count?: number | null;
  dislikes_count?: number | null;
  my_reaction?: string | null;
  author?: MyMessageApiSender | null;
  sender?: MyMessageApiSender | null;
  recipient?: MyMessageApiSender | null;
  receiver?: MyMessageApiSender | null;
  target_user?: MyMessageApiSender | null;
  counterpart?: MyMessageApiSender | null;
  restricted_current_user?: boolean | null;
  movie?: MyMessageApiMovie | null;
}

function resolveMessageEntityId(value: unknown, fallback: string): string | number {
  if (typeof value === "string" && value.trim() !== "") return value;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  return fallback;
}

function normalizeMessageContent(value: string | null | undefined): string {
  return (value || "").trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

function resolveMessageText(item: MyMessageApiItem): string | null {
  return (
    safeTrim(item.body) ||
    safeTrim(item.content) ||
    safeTrim(item.text) ||
    safeTrim(item.comment) ||
    safeTrim(item.message) ||
    null
  );
}

function isPrivateMessageType(item: MyMessageApiItem): boolean {
  const normalizedType = safeTrim(item.activity_type)?.toLocaleLowerCase();
  return normalizedType === "private_message";
}

function isReactionOrActivitySummary(item: MyMessageApiItem): boolean {
  const normalizedType = safeTrim(pickFirst(item.activity_type, item.event_type, item.type))?.toLocaleLowerCase();
  if (!normalizedType) return false;
  return (
    normalizedType.includes("reaction") ||
    normalizedType.includes("like") ||
    normalizedType.includes("dislike") ||
    normalizedType.includes("activity")
  );
}

function isReactionSummaryText(text: string): boolean {
  const normalized = text.trim().toLocaleLowerCase();
  if (!normalized) return false;
  return (
    normalized.includes("le gustó tu mensaje") ||
    normalized.includes("te gustó el mensaje de") ||
    normalized.includes("no le gustó tu mensaje") ||
    normalized.includes("no te gustó el mensaje de")
  );
}

interface ParsedMessageCandidate {
  item: MyMessageItem;
  messageId: string | null;
  commentId: string | null;
  isPrivateMessage: boolean;
  normalizedContent: string;
  fallbackKey: string;
}

function getMessageCounterpartUsername(item: MyMessageItem): string {
  const counterpart = item.direction === "sent" ? item.recipient || item.sender : item.sender;
  return counterpart.username.trim().toLocaleLowerCase();
}

function toParsedMessageCandidate(item: MyMessageApiItem, index: number, preserveItemId = false): ParsedMessageCandidate | null {
  const text = resolveMessageText(item);
  if (!text) return null;
  if (isReactionOrActivitySummary(item)) return null;
  if (isReactionSummaryText(text)) return null;
  if (preserveItemId && !((typeof item.id === "string" && item.id.trim() !== "") || (typeof item.id === "number" && Number.isFinite(item.id)))) return null;

  const mapped = toMessageItem(item, index, text, preserveItemId);
  const normalizedContent = normalizeMessageContent(text);
  const messageId = toStringOrNull(item.message_id);
  const commentId = toStringOrNull(item.comment_id);
  const movieId = String(resolveMessageEntityId(pickFirst(item.movie?.id, item.movie_id), `movie-${index}`));
  const counterpartUsername = getMessageCounterpartUsername(mapped);
  const fallbackKey = [
    movieId,
    mapped.createdAt,
    counterpartUsername,
    normalizedContent,
  ].join("::");

  return {
    item: mapped,
    messageId,
    commentId,
    isPrivateMessage: isPrivateMessageType(item),
    normalizedContent,
    fallbackKey,
  };
}

function dedupeMessageCandidates(candidates: ParsedMessageCandidate[]): MyMessageItem[] {
  const byMessageId = new Map<string, ParsedMessageCandidate>();
  const byCommentId = new Map<string, ParsedMessageCandidate>();
  const byPrivateId = new Map<MyMessageItem["id"], ParsedMessageCandidate>();
  const byFallback = new Map<string, ParsedMessageCandidate>();
  const deduped: ParsedMessageCandidate[] = [];

  for (const candidate of candidates) {
    const id = candidate.item.id;

    if (candidate.messageId && byMessageId.has(candidate.messageId)) continue;
    if (candidate.commentId && byCommentId.has(candidate.commentId)) continue;
    if (candidate.isPrivateMessage && byPrivateId.has(id)) continue;
    if (byFallback.has(candidate.fallbackKey)) continue;

    deduped.push(candidate);
    if (candidate.messageId) byMessageId.set(candidate.messageId, candidate);
    if (candidate.commentId) byCommentId.set(candidate.commentId, candidate);
    if (candidate.isPrivateMessage) byPrivateId.set(id, candidate);
    byFallback.set(candidate.fallbackKey, candidate);
  }

  return deduped.map((candidate) => candidate.item);
}

function toMessageItem(item: MyMessageApiItem, index: number, resolvedText?: string, preserveItemId = false): MyMessageItem {
  const sender = item.author || item.sender || item.counterpart || item.target_user;
  const recipient = item.recipient || item.receiver || item.target_user || item.counterpart;
  const normalizedDirection = safeTrim(item.direction)?.toLocaleLowerCase();
  const direction: MyMessageItem["direction"] =
    normalizedDirection === "sent" || normalizedDirection === "outgoing"
      ? "sent"
      : normalizedDirection === "received" || normalizedDirection === "incoming"
        ? "received"
        : isTrueValue(item.is_sent)
          ? "sent"
          : "received";
  const movie = item.movie;
  const titleSpanish = safeTrim(movie?.title_spanish);
  const titleEnglish = safeTrim(movie?.title_english);
  const movieTitle = titleSpanish || titleEnglish || "Título desconocido";
  const movieSecondaryTitle = titleSpanish && titleEnglish && titleSpanish !== titleEnglish ? titleEnglish : null;
  const metadataType = safeTrim(movie?.type) || undefined;
  const metadataGenre = safeTrim(movie?.genre) || undefined;
  const moviePosterUrl = safeTrim(movie?.image);
  const representedUserRestricted = isTrueValue(item.restricted_current_user);

  return {
    id: preserveItemId ? resolveMessageEntityId(item.id, `message-${index}`) : String(pickFirst(item.id, `message-${index}`)),
    direction,
    sender: {
      id: String(pickFirst(sender?.id, `sender-${index}`)),
      username: safeTrim(sender?.username) || "usuario",
      displayName: null,
      avatarUrl: safeTrim(sender?.avatar),
      followersCount: null,
      restrictedCurrentUser: isTrueValue(sender?.restricted_current_user) || (direction === "received" && representedUserRestricted),
    },
    recipient: recipient
      ? {
          id: String(pickFirst(recipient.id, `recipient-${index}`)),
          username: safeTrim(recipient.username) || "usuario",
          displayName: null,
          avatarUrl: safeTrim(recipient.avatar),
          followersCount: null,
          restrictedCurrentUser: isTrueValue(recipient.restricted_current_user) || (direction === "sent" && representedUserRestricted),
        }
      : null,
    movieId: resolveMessageEntityId(movie?.id, `movie-${index}`),
    movieTitle,
    movieSecondaryTitle,
    moviePosterUrl: moviePosterUrl || null,
    movieType: metadataType,
    movieGenre: metadataGenre,
    text: resolvedText || resolveMessageText(item) || "",
    createdAt: safeTrim(item.created_at) || new Date().toISOString(),
  };
}

function parseMyMessages(payload: unknown, preserveBackendOrder = false): PaginatedMyMessages {
  const root = toRecord(payload);
  const data = toRecord(root?.data);
  const results = Array.isArray(payload)
    ? payload
    : Array.isArray(root?.results)
      ? root.results
      : Array.isArray(root?.items)
        ? root.items
        : Array.isArray(root?.messages)
          ? root.messages
          : Array.isArray(data?.results)
            ? data.results
            : Array.isArray(data?.items)
              ? data.items
              : Array.isArray(data?.messages)
                ? data.messages
      : [];

  const items = dedupeMessageCandidates(
    results
    .map((entry) => toRecord(entry))
    .filter((entry): entry is Record<string, unknown> => Boolean(entry))
    .map((entry) => entry as MyMessageApiItem)
    .map((entry, index) => toParsedMessageCandidate(entry, index, preserveBackendOrder))
    .filter((entry): entry is ParsedMessageCandidate => Boolean(entry)),
  );
  if (!preserveBackendOrder) {
    items.sort((left, right) => {
      const leftTs = new Date(left.createdAt).getTime();
      const rightTs = new Date(right.createdAt).getTime();
      if (Number.isNaN(leftTs) || Number.isNaN(rightTs)) return 0;
      return rightTs - leftTs;
    });
  }

  return {
    items,
    next: typeof root?.next === "string" ? root.next : typeof data?.next === "string" ? data.next : null,
  };
}

function buildUserProfileEndpoint(username: string): string {
  return PROFILE_USER_ENDPOINT_TEMPLATE.replace("{username}", encodeURIComponent(username));
}

function buildPublicUserProfileEndpoint(username: string): string {
  return PROFILE_PUBLIC_USER_ENDPOINT_TEMPLATE.replace("{username}", encodeURIComponent(username));
}

function buildUserFavoritesEndpoint(username: string): string {
  return PROFILE_USER_FAVORITES_ENDPOINT_TEMPLATE.replace("{username}", encodeURIComponent(username));
}

function buildUserFriendsEndpoint(username: string): string {
  return PROFILE_USER_FRIENDS_ENDPOINT_TEMPLATE.replace("{username}", encodeURIComponent(username));
}

function buildSocialUserFriendsEndpoint(username: string): string {
  return PROFILE_SOCIAL_USER_FRIENDS_ENDPOINT_TEMPLATE.replace("{username}", encodeURIComponent(username));
}

function parseUserScope(scope: SocialActivityScope): string | null {
  if (!scope.startsWith("user:")) return null;
  const username = scope.slice(5).trim();
  return username || null;
}

function buildUserActivityEndpoint(username: string): string {
  return PROFILE_USER_ACTIVITY_ENDPOINT_TEMPLATE.replace("{username}", encodeURIComponent(username));
}

function filterUsernameScopedActivity(items: SocialActivityItem[], username: string): SocialActivityItem[] {
  const normalizedExpected = username.trim().toLocaleLowerCase();
  if (!normalizedExpected || items.length === 0) return items;

  return items.filter((item) => {
    const normalizedActivityType = item.activityType?.trim().toLocaleLowerCase() || "";
    const isPublicCommentReactionType =
      normalizedActivityType === "public_comment_reaction" ||
      normalizedActivityType === "public_comment_like" ||
      normalizedActivityType === "public_comment_dislike";

    if (!isPublicCommentReactionType) {
      return item.user.username.toLocaleLowerCase() === normalizedExpected;
    }

    return (
      item.user.username.toLocaleLowerCase() === normalizedExpected ||
      item.reactionActorUsername?.toLocaleLowerCase() === normalizedExpected ||
      item.likedCommentAuthorUsername?.toLocaleLowerCase() === normalizedExpected ||
      item.isGivenReaction === true ||
      item.isReceivedReaction === true
    );
  });
}

function buildActivityScopeEndpoint(scope: SocialActivityScope): string {
  if (scope === "me") return `${PROFILE_FEED_ACTIVITY_ENDPOINT}?scope=me`;

  const username = parseUserScope(scope);
  if (username) {
    return buildUserActivityEndpoint(username);
  }

  const params = new URLSearchParams({ scope: scope });
  return `${PROFILE_FEED_ACTIVITY_ENDPOINT}?${params.toString()}`;
}

function normalizeActivityNextEndpoint(next: string): string {
  if (next.startsWith("http://") || next.startsWith("https://")) {
    const { pathname, search } = new URL(next);
    const normalizedPath = pathname.startsWith("/api/") ? pathname.replace(/^\/api/, "") : pathname;
    return `${normalizedPath}${search}`;
  }

  if (next.startsWith("/api/")) {
    return next.replace(/^\/api/, "");
  }

  return next;
}

export async function getFavoriteMovies(): Promise<FavoriteMovie[]> {
  try {
    const payload = await apiFetch(PROFILE_FAVORITES_ENDPOINT);
    return parseFavorites(payload);
  } catch (error) {
    if (error instanceof ApiError && error.status >= 500) {
      return withArtificialDelay([...favoriteMoviesMock]);
    }

    throw error;
  }
}

function splitFullName(value: unknown): { firstName: string | null; lastName: string | null } {
  const normalized = safeTrim(value);
  if (!normalized) return { firstName: null, lastName: null };

  const [firstName, ...lastNameParts] = normalized.split(/\s+/);
  return {
    firstName: safeTrim(firstName),
    lastName: safeTrim(lastNameParts.join(" ")),
  };
}

function toSocialUser(user: Record<string, unknown>, fallbackId: string): SocialUser | null {
  const nestedUser = toRecord(user.user);
  const username = safeTrim(
    pickFirst(user.username, user.user_name, nestedUser?.username, nestedUser?.user_name, user.name),
  );
  if (!username) return null;
  const profile = toRecord(user.profile) ?? toRecord(nestedUser?.profile);
  const profilePersonalData = toRecord(profile?.personal_data) ?? toRecord(profile?.personalData);
  const nestedProfile = toRecord(nestedUser?.profile);
  const nestedProfilePersonalData =
    toRecord(nestedProfile?.personal_data) ?? toRecord(nestedProfile?.personalData);
  const personalData =
    toRecord(user.personal_data) ??
    toRecord(user.personalData) ??
    profilePersonalData ??
    toRecord(nestedUser?.personal_data) ??
    toRecord(nestedUser?.personalData) ??
    nestedProfilePersonalData;
  const friendship = toRecord(user.friendship) || toRecord(profile?.friendship);
  const displayName = safeTrim(
    pickFirst(
      user.display_name,
      user.displayName,
      user.full_name,
      user.fullName,
      user.name,
      profile?.display_name,
      profile?.displayName,
      profile?.full_name,
      profile?.fullName,
      personalData?.display_name,
      personalData?.displayName,
      personalData?.full_name,
      personalData?.fullName,
      personalData?.name,
      nestedUser?.display_name,
      nestedUser?.displayName,
      nestedUser?.full_name,
      nestedUser?.fullName,
      nestedUser?.name,
    ),
  );
  const derivedName =
    displayName && displayName.toLocaleLowerCase() !== username.toLocaleLowerCase()
      ? splitFullName(displayName)
      : { firstName: null, lastName: null };
  const firstName = safeTrim(
    pickFirst(
      user.first_name,
      user.firstName,
      profile?.first_name,
      profile?.firstName,
      personalData?.first_name,
      personalData?.firstName,
      nestedUser?.first_name,
      nestedUser?.firstName,
      derivedName.firstName,
    ),
  );
  const lastName = safeTrim(
    pickFirst(
      user.last_name,
      user.lastName,
      profile?.last_name,
      profile?.lastName,
      personalData?.last_name,
      personalData?.lastName,
      nestedUser?.last_name,
      nestedUser?.lastName,
      derivedName.lastName,
    ),
  );

  return {
    id: String(pickFirst(user.id, user.user_id, nestedUser?.id, nestedUser?.user_id, fallbackId)),
    username,
    displayName,
    avatarUrl: safeTrim(
      pickFirst(
        user.avatar,
        user.avatar_url,
        user.profile_image,
        user.photo_url,
        profile?.avatar,
        personalData?.avatar,
        nestedUser?.avatar,
        nestedUser?.avatar_url,
      ),
    ),
    followersCount: resolveFollowersCount(user),
    firstName,
    lastName,
    age: toNumberOrNull(pickFirst(user.age, profile?.age, personalData?.age)),
    ageVisible: toBooleanOrNull(
      pickFirst(user.birth_date_visible, user.age_visible, profile?.birth_date_visible, personalData?.birth_date_visible),
    ),
    genderIdentity: safeTrim(
      pickFirst(user.gender_identity, user.gender, profile?.gender_identity, personalData?.gender_identity),
    ),
    genderIdentityVisible: toBooleanOrNull(
      pickFirst(
        user.gender_identity_visible,
        user.gender_visible,
        profile?.gender_identity_visible,
        personalData?.gender_identity_visible,
      ),
    ),
    canViewFullProfile: toBooleanOrNull(pickFirst(user.can_view_full_profile, user.canViewFullProfile, profile?.can_view_full_profile)),
    profileAccess: safeTrim(pickFirst(user.profile_access, user.profileAccess, profile?.profile_access)),
    isFollowing: toBooleanOrNull(pickFirst(user.is_following, user.isFollowing, profile?.is_following, profile?.isFollowing)),
    canFollow: toBooleanOrNull(pickFirst(user.can_follow, user.canFollow, profile?.can_follow, profile?.canFollow)),
    friendshipStatus: normalizeFriendshipStatus(pickFirst(user.friendship_status, user.friendshipStatus, profile?.friendship_status, profile?.friendshipStatus)),
    friendshipId: normalizeOptionalId(
      pickFirst(
        user.friendship_id,
        user.friendshipId,
        friendship?.id,
        profile?.friendship_id,
        profile?.friendshipId,
      ),
    ),
    canSendFriendRequest: toBooleanOrNull(
      pickFirst(user.can_send_friend_request, user.canSendFriendRequest, profile?.can_send_friend_request, profile?.canSendFriendRequest),
    ),
    isPrivateProfile: toBooleanOrNull(pickFirst(user.is_private_profile, user.isPrivateProfile, profile?.is_private_profile, profile?.isPrivateProfile)),
    isRestrictedByVisitedUser: toBooleanOrNull(
      pickFirst(
        user.is_restricted_by_visited_user,
        user.isRestrictedByVisitedUser,
        profile?.is_restricted_by_visited_user,
        profile?.isRestrictedByVisitedUser,
      ),
    ),
    profileVisibility: normalizeProfileVisibility(
      pickFirst(
        user.visibility,
        user.profile_visibility,
        user.profileVisibility,
        user.privacy_visibility,
        user.profile_type,
        user.profileType,
        user.public_visibility,
        user.is_public,
        profile?.visibility,
        profile?.profile_visibility,
        profile?.profileVisibility,
        profile?.privacy_visibility,
        profile?.profile_type,
        profile?.profileType,
        profile?.public_visibility,
        profile?.is_public,
      ),
    ),
    friendRequestsRestricted: toBooleanOrNull(
      pickFirst(
        user.friend_requests_restricted,
        user.friendRequestsRestricted,
        profile?.friend_requests_restricted,
        profile?.friendRequestsRestricted,
      ),
    ),
  };
}

function toSearchResultUserRecord(item: unknown): Record<string, unknown> | null {
  const record = toRecord(item);
  if (!record) return null;

  const data = toRecord(record.data);
  const user = toRecord(record.user);
  const profile = toRecord(record.profile);
  const candidate = user || profile || data || record;

  return { ...record, ...candidate };
}

function parseUserSearchResults(payload: unknown): PaginatedUserSearchResults {
  const root = toRecord(payload);
  const data = toRecord(root?.data);
  const results = getCollection(payload);
  const items = results
    .map((item, index) => toSocialUser(toSearchResultUserRecord(item) ?? {}, `user-search-${index + 1}`))
    .filter(isNonNullSocialUser);

  return {
    items,
    next: typeof root?.next === "string" ? root.next : typeof data?.next === "string" ? data.next : null,
  };
}

function buildUserSearchEndpoint(query: string): string {
  return `${PROFILE_USER_SEARCH_ENDPOINT}?${new URLSearchParams({ q: query.trim(), page: "1" }).toString()}`;
}

export async function searchUsers(query: string, nextEndpoint: string | null = null, signal?: AbortSignal): Promise<PaginatedUserSearchResults> {
  const trimmed = query.trim();
  if (!trimmed) return { items: [], next: null };

  const endpoint = nextEndpoint ? normalizeActivityNextEndpoint(nextEndpoint) : buildUserSearchEndpoint(trimmed);
  const payload = await apiFetch(endpoint, { signal });
  return parseUserSearchResults(payload);
}

let inFlightMyProfileRequest: Promise<SocialUser | null> | null = null;

export function getMyProfile(): Promise<SocialUser | null> {
  if (inFlightMyProfileRequest) return inFlightMyProfileRequest;

  const request = (async () => {
    const payload = await apiFetch(PROFILE_ME_ENDPOINT);
    const record = toRecord(payload);
    if (!record) return null;

    const data = toRecord(record.data);
    const nestedUser = toRecord(record.user) ?? toRecord(data?.user);
    const nestedProfile = toRecord(record.profile) ?? toRecord(data?.profile);
    const nestedPersonalData = toRecord(record.personal_data) ?? toRecord(data?.personal_data);
    const source = {
      ...record,
      ...(data ?? {}),
      ...(nestedUser ?? {}),
      profile: nestedProfile,
      personal_data: nestedPersonalData,
    };

    return toSocialUser(source, "me");
  })();

  inFlightMyProfileRequest = request;
  const clearInFlightRequest = () => {
    if (inFlightMyProfileRequest === request) inFlightMyProfileRequest = null;
  };
  void request.then(clearInFlightRequest, clearInFlightRequest);

  return request;
}

export async function getUserProfileByUsername(username: string): Promise<SocialUser | null> {
  const attempts = [buildUserProfileEndpoint(username), buildPublicUserProfileEndpoint(username)];
  let mergedProfile: SocialUser | null = null;

  for (const endpoint of attempts) {
    try {
      const payload = await apiFetch(endpoint);
      const record = toRecord(payload);
      if (!record) continue;

      const candidate =
        toRecord(record.user) ||
        toRecord(record.profile) ||
        toRecord(record.data) ||
        record;

      const normalized = toSocialUser({ ...record, ...candidate }, `user-${username}`);
      if (!normalized) continue;

      if (!mergedProfile) {
        mergedProfile = normalized;
        continue;
      }

      mergedProfile = {
        ...mergedProfile,
        id: normalized.id || mergedProfile.id,
        username: normalized.username || mergedProfile.username,
        displayName: normalized.displayName ?? mergedProfile.displayName ?? null,
        avatarUrl: normalized.avatarUrl ?? mergedProfile.avatarUrl ?? null,
        followersCount: normalized.followersCount ?? mergedProfile.followersCount,
        firstName: normalized.firstName ?? mergedProfile.firstName ?? null,
        lastName: normalized.lastName ?? mergedProfile.lastName ?? null,
        age: normalized.age ?? mergedProfile.age ?? null,
        ageVisible: normalized.ageVisible ?? mergedProfile.ageVisible ?? null,
        genderIdentity: normalized.genderIdentity ?? mergedProfile.genderIdentity ?? null,
        genderIdentityVisible: normalized.genderIdentityVisible ?? mergedProfile.genderIdentityVisible ?? null,
        canViewFullProfile: normalized.canViewFullProfile ?? mergedProfile.canViewFullProfile ?? null,
        profileAccess: normalized.profileAccess ?? mergedProfile.profileAccess ?? null,
        isFollowing: normalized.isFollowing ?? mergedProfile.isFollowing ?? null,
        canFollow: normalized.canFollow ?? mergedProfile.canFollow ?? null,
        friendshipStatus: normalized.friendshipStatus ?? mergedProfile.friendshipStatus ?? null,
        friendshipId: normalized.friendshipId ?? mergedProfile.friendshipId ?? null,
        canSendFriendRequest: normalized.canSendFriendRequest ?? mergedProfile.canSendFriendRequest ?? null,
        friendRequestsRestricted: normalized.friendRequestsRestricted ?? mergedProfile.friendRequestsRestricted ?? null,
        isPrivateProfile: normalized.isPrivateProfile ?? mergedProfile.isPrivateProfile ?? null,
        profileVisibility: mergedProfile.profileVisibility ?? normalized.profileVisibility ?? null,
        isRestrictedByVisitedUser: normalized.isRestrictedByVisitedUser ?? mergedProfile.isRestrictedByVisitedUser ?? null,
      };
    } catch (error) {
      if (error instanceof ApiError && [404, 405, 422].includes(error.status)) {
        continue;
      }
      throw error;
    }
  }

  return mergedProfile;
}

export type UserVisitabilityProfile = Pick<SocialUser, "profileAccess" | "canViewFullProfile">;

export async function getUserVisitabilityByUsername(username: string): Promise<UserVisitabilityProfile | null> {
  const payload = await apiFetch(`/users/${encodeURIComponent(username)}/`);
  const record = toRecord(payload);
  if (!record) return null;

  const data = toRecord(record.data);
  const user = toRecord(record.user) ?? toRecord(data?.user) ?? data ?? record;
  const profile = toRecord(record.profile) ?? toRecord(data?.profile) ?? toRecord(user.profile);

  return {
    profileAccess: safeTrim(pickFirst(user.profile_access, user.profileAccess, profile?.profile_access, profile?.profileAccess)),
    canViewFullProfile: toBooleanOrNull(
      pickFirst(user.can_view_full_profile, user.canViewFullProfile, profile?.can_view_full_profile, profile?.canViewFullProfile),
    ),
  };
}

export async function getFavoriteMoviesByUsername(username: string): Promise<FavoriteMovie[]> {
  const attempts = [buildUserFavoritesEndpoint(username)];

  for (const endpoint of attempts) {
    try {
      const payload = await apiFetch(endpoint);
      return parseFavorites(payload, { forVisitedProfile: true });
    } catch (error) {
      if (error instanceof ApiError && [404, 405, 422].includes(error.status)) {
        continue;
      }
      throw error;
    }
  }

  return [];
}

function pickRecommendationRating(...values: unknown[]): number | null {
  for (const value of values) {
    const rating = toNumberOrNull(value);
    if (rating !== null) return rating;
  }

  return null;
}

function parseUserMovieRecommendations(payload: unknown): UserMovieRecommendation[] {
  const asRecord = toRecord(payload);
  const dataRecord = toRecord(asRecord?.data);
  const collection = Array.isArray(payload)
    ? payload
    : Array.isArray(asRecord?.results)
      ? asRecord.results
      : Array.isArray(asRecord?.items)
        ? asRecord.items
        : Array.isArray(asRecord?.recommendations)
          ? asRecord.recommendations
          : Array.isArray(asRecord?.movie_recommendations)
            ? asRecord.movie_recommendations
            : Array.isArray(dataRecord?.results)
              ? dataRecord.results
              : Array.isArray(dataRecord?.items)
                ? dataRecord.items
                : Array.isArray(dataRecord?.recommendations)
                  ? dataRecord.recommendations
                  : Array.isArray(dataRecord?.movie_recommendations)
                    ? dataRecord.movie_recommendations
                    : [];

  return collection
    .map((item) => toRecord(item))
    .filter((item): item is Record<string, unknown> => Boolean(item))
    .map((item) => {
      const nestedMovie = toRecord(item.movie) ?? item;
      const ratingSource = toRecord(item.ratings) ?? toRecord(nestedMovie.ratings);
      const displayRating = pickRecommendationRating(
        item.display_rating,
        item.general_rating,
        item.average_rating,
        item.avg_rating,
        item.real_ratings_avg,
        item.real_rating_avg,
        item.external_rating,
        ratingSource?.display_rating,
        ratingSource?.general_rating,
        ratingSource?.average_rating,
        ratingSource?.avg_rating,
        ratingSource?.real_ratings_avg,
        ratingSource?.real_rating_avg,
        nestedMovie.display_rating,
        nestedMovie.general_rating,
        nestedMovie.average_rating,
        nestedMovie.avg_rating,
        nestedMovie.real_ratings_avg,
        nestedMovie.real_rating_avg,
        nestedMovie.external_rating,
        item.rating,
        nestedMovie.rating,
      );
      const followingAvgRating = pickRecommendationRating(
        item.following_avg_rating,
        item.following_rating,
        item.followed_avg_rating,
        item.followed_rating,
        ratingSource?.following_avg_rating,
        ratingSource?.following_rating,
        ratingSource?.followed_avg_rating,
        ratingSource?.followed_rating,
        nestedMovie.following_avg_rating,
        nestedMovie.following_rating,
        nestedMovie.followed_avg_rating,
        nestedMovie.followed_rating,
      );
      const myRating = pickRecommendationRating(
        item.my_rating,
        item.user_rating,
        item.authenticated_user_rating,
        item.current_user_rating,
        ratingSource?.my_rating,
        ratingSource?.user_rating,
        ratingSource?.authenticated_user_rating,
        ratingSource?.current_user_rating,
        nestedMovie.my_rating,
        nestedMovie.user_rating,
        nestedMovie.authenticated_user_rating,
        nestedMovie.current_user_rating,
      );

      return {
        id: String(pickFirst(nestedMovie.id, nestedMovie.movie_id, item.movie_id, item.id, "")),
        titleSpanish: safeTrim(pickFirst(item.title_spanish, nestedMovie.title_spanish)) || "Sin título",
        titleEnglish: safeTrim(pickFirst(item.title_english, nestedMovie.title_english)) || "Sin título en inglés",
        image: safeTrim(pickFirst(item.image, item.poster, item.poster_url, nestedMovie.image, nestedMovie.poster, nestedMovie.poster_url)),
        genre: safeTrim(pickFirst(item.genre, nestedMovie.genre, nestedMovie.genres)) || "-",
        type: safeTrim(pickFirst(item.type, nestedMovie.type)) || "-",
        releaseYear: normalizeReleaseYear(pickFirst(item.release_year, nestedMovie.release_year)) || "—",
        director: safeTrim(pickFirst(item.director, nestedMovie.director, item.director_name, nestedMovie.director_name)) || "-",
        castMembers: safeTrim(pickFirst(item.cast_members, nestedMovie.cast_members, item.cast, nestedMovie.cast)) || "-",
        displayRating,
        followingAvgRating,
        followingRating: followingAvgRating,
        myRating,
        createdAt: safeTrim(pickFirst(item.created_at, nestedMovie.created_at)),
        updatedAt: safeTrim(pickFirst(item.updated_at, nestedMovie.updated_at)),
        recommendedAt: safeTrim(pickFirst(item.recommended_at, item.created_at, nestedMovie.recommended_at)),
      };
    })
    .filter((item) => item.id.trim() !== "");
}

export async function getUserMovieRecommendationsByUsername(username: string): Promise<UserMovieRecommendation[]> {
  const endpoint = PROFILE_USER_MOVIE_RECOMMENDATIONS_ENDPOINT_TEMPLATE.replace("{username}", encodeURIComponent(username.trim()));
  const payload = await apiFetch(endpoint);
  return parseUserMovieRecommendations(payload);
}

export async function setFavoriteMovie(slot: number, movieId: string | number): Promise<void> {
  await apiFetch(`${PROFILE_FAVORITES_ENDPOINT}${slot}/`, {
    method: "PUT",
    body: JSON.stringify({ movie_id: movieId }),
  });
}

export async function removeFavoriteMovie(slot: number): Promise<void> {
  await apiFetch(`${PROFILE_FAVORITES_ENDPOINT}${slot}/`, {
    method: "DELETE",
  });
}

export async function rateFavoriteMovie(movieId: string | number, score: number): Promise<unknown> {
  return apiFetch(`/movies/${encodeURIComponent(String(movieId))}/rating/`, {
    method: "PUT",
    body: JSON.stringify({ score }),
  });
}

export async function searchFavoriteMovieCandidates(query: string): Promise<FavoriteMovieSearchResult[]> {
  const endpoint = `/movies/?${new URLSearchParams({ search: query.trim(), page: "1" }).toString()}`;
  const payload = await apiFetch(endpoint);
  const movies = parseMovieList(payload);

  return movies.map((movie, index) => {
    const normalized = normalizeMovie(
      {
        id: movie.id,
        title: movie.title,
        year: movie.year,
        type: movie.contentType,
        genre: movie.genres,
        display_rating: movie.displayRating,
        following_avg_rating: movie.followingAvgRating,
        following_ratings_count: movie.followingRatingsCount,
        my_rating: movie.myRating,
      },
      index,
    );

    return {
      id: String(normalized.id),
      title: normalized.displayTitle,
      displayTitle: normalized.displayTitle,
      displaySecondaryTitle: normalized.displaySecondaryTitle,
      year: normalized.year,
      genre: normalized.genres.join(", ") || "-",
      type: normalized.contentType,
      generalRating: normalized.displayRating,
      followingRating: normalized.followingAvgRating,
      followingRatingsCount: normalized.followingRatingsCount,
      myRating: normalized.myRating,
    };
  });
}

function buildUserFollowEndpoint(username: string): string {
  return USER_FOLLOW_ENDPOINT_TEMPLATE.replace("{username}", encodeURIComponent(username.trim()));
}

function buildUserFriendRequestEndpoint(username: string): string {
  return USER_FRIEND_REQUEST_ENDPOINT_TEMPLATE.replace("{username}", encodeURIComponent(username.trim()));
}

function buildFriendshipAcceptEndpoint(id: string | number): string {
  return FRIENDSHIP_ACCEPT_ENDPOINT_TEMPLATE.replace("{id}", encodeURIComponent(String(id)));
}

function buildFriendshipRejectEndpoint(id: string | number): string {
  return FRIENDSHIP_REJECT_ENDPOINT_TEMPLATE.replace("{id}", encodeURIComponent(String(id)));
}

function buildFriendshipDeleteEndpoint(id: string | number): string {
  return FRIENDSHIP_DELETE_ENDPOINT_TEMPLATE.replace("{id}", encodeURIComponent(String(id)));
}

function parseFriendRequestUser(entry: Record<string, unknown>, direction: "sent" | "received", index: number): SocialUser | null {
  const user =
    (direction === "sent"
      ? toRecord(pickFirst(entry.receiver, entry.to_user, entry.addressee, entry.friend, entry.other_user, entry.user))
      : toRecord(pickFirst(entry.sender, entry.from_user, entry.requester, entry.friend, entry.other_user, entry.user))) ||
    toRecord(entry.profile) ||
    entry;

  return toSocialUser(user, `friend-request-${index + 1}`);
}

function parseFriendRequestDirection(entry: Record<string, unknown>): "sent" | "received" | null {
  const rawDirection = safeTrim(pickFirst(entry.direction, entry.request_direction, entry.type, entry.kind))?.toLocaleLowerCase();
  if (rawDirection) {
    if (["sent", "outgoing", "sent_pending", "outbound"].includes(rawDirection)) return "sent";
    if (["received", "incoming", "received_pending", "inbound"].includes(rawDirection)) return "received";
  }

  const status = normalizeFriendshipStatus(pickFirst(entry.friendship_status, entry.status, entry.request_status, entry.state));
  if (status === "sent_pending") return "sent";
  if (status === "received_pending") return "received";
  return null;
}

function getFriendRequestEntries(payload: unknown): Record<string, unknown>[] {
  const root = toRecord(payload);
  const data = toRecord(root?.data);
  const explicitEntries = getCollection(payload).map((item) => toRecord(item)).filter((item): item is Record<string, unknown> => Boolean(item));
  const sent = pickFirst(root?.sent, root?.sent_requests, root?.outgoing, data?.sent, data?.sent_requests, data?.outgoing);
  const received = pickFirst(root?.received, root?.received_requests, root?.incoming, data?.received, data?.received_requests, data?.incoming);
  const directionalEntries = [
    ...(Array.isArray(sent) ? sent.map((item) => ({ ...(toRecord(item) ?? {}), direction: "sent" })) : []),
    ...(Array.isArray(received) ? received.map((item) => ({ ...(toRecord(item) ?? {}), direction: "received" })) : []),
  ];

  return directionalEntries.length > 0 ? directionalEntries : explicitEntries;
}

function parseFriendRequests(payload: unknown): FriendRequest[] {
  return getFriendRequestEntries(payload)
    .map((entry, index): FriendRequest | null => {
      const direction = parseFriendRequestDirection(entry);
      if (!direction) return null;
      const id = pickFirst(entry.id, entry.friendship_id, entry.request_id);
      if (id === null) return null;
      const user = parseFriendRequestUser(entry, direction, index);
      if (!user) return null;
      return { id: String(id), direction, user };
    })
    .filter((request): request is FriendRequest => Boolean(request));
}

export async function followUser(username: string): Promise<void> {
  await apiFetch(buildUserFollowEndpoint(username), { method: "POST" });
}

export async function unfollowUser(username: string): Promise<void> {
  await apiFetch(buildUserFollowEndpoint(username), { method: "DELETE" });
}

export async function sendFriendRequest(username: string): Promise<void> {
  await apiFetch(buildUserFriendRequestEndpoint(username), { method: "POST" });
}

export async function cancelFriendRequest(username: string): Promise<void> {
  await apiFetch(buildUserFriendRequestEndpoint(username), { method: "DELETE" });
}

export async function getMyFriendRequests(): Promise<FriendRequest[]> {
  const payload = await apiFetch(ME_FRIEND_REQUESTS_ENDPOINT);
  return parseFriendRequests(payload);
}

export async function acceptFriendship(friendshipId: string | number): Promise<void> {
  await apiFetch(buildFriendshipAcceptEndpoint(friendshipId), { method: "POST" });
}

export async function rejectFriendship(friendshipId: string | number): Promise<void> {
  await apiFetch(buildFriendshipRejectEndpoint(friendshipId), { method: "POST" });
}

export async function deleteAcceptedFriendship(friendshipId: string | number): Promise<void> {
  await apiFetch(buildFriendshipDeleteEndpoint(friendshipId), { method: "DELETE" });
}

let inFlightTopFriendsRequest: Promise<SocialUser[]> | null = null;

export function getTopFriends(): Promise<SocialUser[]> {
  if (inFlightTopFriendsRequest) return inFlightTopFriendsRequest;

  const request = (async () => {
    const payload = await apiFetch(PROFILE_FRIENDS_ENDPOINT);
    const friends = parseAcceptedFriends(payload);
    return sortUsersByFollowersDesc(friends);
  })();

  inFlightTopFriendsRequest = request;
  const clearInFlightRequest = () => {
    if (inFlightTopFriendsRequest === request) inFlightTopFriendsRequest = null;
  };
  void request.then(clearInFlightRequest, clearInFlightRequest);

  return request;
}

export async function getTopFriendsByUsername(username: string): Promise<SocialUser[]> {
  const attempts = [buildUserFriendsEndpoint(username), buildSocialUserFriendsEndpoint(username)];

  for (const endpoint of attempts) {
    try {
      const payload = await apiFetch(endpoint);
      const friends = parseAcceptedFriends(payload, username);
      return sortUsersByFollowersDesc(friends);
    } catch (error) {
      if (error instanceof ApiError && [404, 405, 422].includes(error.status)) {
        continue;
      }
      throw error;
    }
  }

  return [];
}

let inFlightTopFollowingRequest: Promise<SocialUser[]> | null = null;

export function getTopFollowing(): Promise<SocialUser[]> {
  if (inFlightTopFollowingRequest) return inFlightTopFollowingRequest;

  const request = (async () => {
    const results = await tryFollowingEndpoints();
    return sortUsersByFollowersDesc(results);
  })();

  inFlightTopFollowingRequest = request;
  const clearInFlightRequest = () => {
    if (inFlightTopFollowingRequest === request) inFlightTopFollowingRequest = null;
  };
  void request.then(clearInFlightRequest, clearInFlightRequest);

  return request;
}

export async function getTopFollowingByUsername(username: string): Promise<SocialUser[]> {
  const attempts = [
    buildUserFollowingEndpoint(username),
    `${PROFILE_ME_FOLLOWING_ENDPOINT}?${new URLSearchParams({ username }).toString()}`,
  ];

  for (const endpoint of attempts) {
    try {
      const payload = await apiFetch(endpoint);
      const parsed = parseFollowingUsers(payload);
      if (parsed.length > 0) return sortUsersByFollowersDesc(parsed);
    } catch (error) {
      if (error instanceof ApiError && [404, 405, 422].includes(error.status)) {
        continue;
      }
      throw error;
    }
  }

  return [];
}

function getCollection(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;

  const root = toRecord(payload);
  if (!root) return [];

  if (Array.isArray(root.results)) return root.results;
  if (Array.isArray(root.items)) return root.items;
  if (Array.isArray(root.following)) return root.following;
  if (Array.isArray(root.users)) return root.users;
  if (Array.isArray(root.friends)) return root.friends;
  if (Array.isArray(root.friendships)) return root.friendships;
  if (Array.isArray(root.connections)) return root.connections;

  const data = toRecord(root.data);
  if (!data) return [];
  if (Array.isArray(data.results)) return data.results;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.following)) return data.following;
  if (Array.isArray(data.users)) return data.users;
  if (Array.isArray(data.friends)) return data.friends;
  if (Array.isArray(data.friendships)) return data.friendships;
  if (Array.isArray(data.connections)) return data.connections;

  return [];
}

function getAcceptedFriendships(payload: unknown): Record<string, unknown>[] {
  return getCollection(payload)
    .map((item) => toRecord(item))
    .filter((item): item is Record<string, unknown> => Boolean(item))
    .filter((entry) => isAcceptedFriendship(entry));
}

function extractFriendCandidateUser(friendship: Record<string, unknown>): Record<string, unknown> {
  return (
    toRecord(friendship.friend) ||
    toRecord(friendship.other_user) ||
    toRecord(friendship.receiver) ||
    toRecord(friendship.sender) ||
    toRecord(friendship.requester) ||
    toRecord(friendship.addressee) ||
    toRecord(friendship.from_user) ||
    toRecord(friendship.to_user) ||
    toRecord(friendship.user) ||
    toRecord(friendship.profile) ||
    friendship
  );
}

function pickFriendCandidateByUsername(
  friendship: Record<string, unknown>,
  requestedUsername?: string,
): Record<string, unknown> | null {
  const requested = requestedUsername?.trim().toLocaleLowerCase();
  const candidates = [
    toRecord(friendship.friend),
    toRecord(friendship.other_user),
    toRecord(friendship.receiver),
    toRecord(friendship.sender),
    toRecord(friendship.requester),
    toRecord(friendship.addressee),
    toRecord(friendship.from_user),
    toRecord(friendship.to_user),
    toRecord(friendship.user),
    toRecord(friendship.profile),
    toRecord(friendship.user_1),
    toRecord(friendship.user_2),
    toRecord(friendship.user1),
    toRecord(friendship.user2),
  ].filter((item): item is Record<string, unknown> => Boolean(item));

  if (candidates.length === 0) return null;
  if (!requested) return candidates[0];

  const exactRequested = candidates.find((candidate) => safeTrim(candidate.username)?.toLocaleLowerCase() === requested);
  if (exactRequested && candidates.length === 1) return exactRequested;

  const notRequested = candidates.find((candidate) => safeTrim(candidate.username)?.toLocaleLowerCase() !== requested);
  if (notRequested) return notRequested;

  return candidates[0];
}

function parseAcceptedFriends(payload: unknown, requestedUsername?: string): SocialUser[] {
  const acceptedFriendships = getAcceptedFriendships(payload);
  return acceptedFriendships
    .map((friendship, index): SocialUser | null => {
      const user = pickFriendCandidateByUsername(friendship, requestedUsername) || extractFriendCandidateUser(friendship);
      const username = safeTrim(pickFirst(user.username, user.name, user.user_name));
      if (!username) return null;

      return {
        id: String(pickFirst(user.id, user.user_id, friendship.id, `friend-${index + 1}`)),
        username,
        displayName: safeTrim(pickFirst(user.display_name, user.displayName, user.full_name)) ?? null,
        avatarUrl: safeTrim(pickFirst(user.avatar, user.avatar_url, user.profile_image, user.photo_url)) ?? null,
        followersCount: resolveFollowersCount({ ...friendship, ...user }),
        firstName: safeTrim(user.first_name),
        lastName: safeTrim(user.last_name),
        age: toNumberOrNull(user.age),
        ageVisible: toBooleanOrNull(pickFirst(user.birth_date_visible, user.age_visible)),
        genderIdentity: safeTrim(pickFirst(user.gender_identity, user.gender)),
        genderIdentityVisible: toBooleanOrNull(pickFirst(user.gender_identity_visible, user.gender_visible)),
      };
    })
    .filter(isNonNullSocialUser);
}

function isAcceptedFriendship(entry: Record<string, unknown>): boolean {
  const hasFriendshipShape =
    Boolean(
      toRecord(entry.friend) ||
      toRecord(entry.other_user) ||
      toRecord(entry.receiver) ||
      toRecord(entry.sender) ||
      toRecord(entry.requester) ||
      toRecord(entry.addressee) ||
      toRecord(entry.from_user) ||
      toRecord(entry.to_user) ||
      toRecord(entry.user_1) ||
      toRecord(entry.user_2) ||
      toRecord(entry.user1) ||
      toRecord(entry.user2),
    ) ||
    Boolean(
      safeTrim(pickFirst(entry.friendship_status, entry.request_status, entry.friendship_id, entry.connection_id)),
    );

  if (!hasFriendshipShape) return true;

  const status = safeTrim(pickFirst(entry.status, entry.friendship_status, entry.request_status, entry.state))?.toLowerCase();
  if (!status) return true;
  return [
    "accepted",
    "accept",
    "friends",
    "friend",
    "active",
    "matched",
    "connected",
    "approved",
    "confirmed",
  ].some((allowed) => status === allowed || status.includes(allowed));
}

function parseFollowingUsers(payload: unknown): SocialUser[] {
  return getCollection(payload)
    .map((item) => toRecord(item))
    .filter((item): item is Record<string, unknown> => Boolean(item))
    .map((entry, index): SocialUser | null => {
      const directUsername = safeTrim(entry.username);
      if (directUsername) {
        return {
          id: String(pickFirst(entry.id, entry.user_id, `following-${index + 1}`)),
          username: directUsername,
          displayName: safeTrim(pickFirst(entry.display_name, entry.displayName)) ?? null,
          avatarUrl: safeTrim(pickFirst(entry.avatar_url, entry.avatar, entry.profile_image, entry.photo_url)) ?? null,
          followersCount: resolveFollowersCount(entry),
          firstName: safeTrim(entry.first_name),
          lastName: safeTrim(entry.last_name),
          age: toNumberOrNull(entry.age),
          ageVisible: toBooleanOrNull(pickFirst(entry.birth_date_visible, entry.age_visible)),
          genderIdentity: safeTrim(pickFirst(entry.gender_identity, entry.gender)),
          genderIdentityVisible: toBooleanOrNull(pickFirst(entry.gender_identity_visible, entry.gender_visible)),
        };
      }

      const user =
        toRecord(entry.following) ||
        toRecord(entry.followed) ||
        toRecord(entry.followed_user) ||
        toRecord(entry.target_user) ||
        toRecord(entry.user) ||
        entry;

      const username = safeTrim(user.username);
      if (!username) return null;

      return {
        id: String(pickFirst(user.id, user.user_id, entry.id, `following-${index + 1}`)),
        username,
        displayName: safeTrim(pickFirst(user.display_name, user.displayName)) ?? null,
        avatarUrl: safeTrim(pickFirst(user.avatar, user.avatar_url, user.profile_image, user.photo_url)) ?? null,
        followersCount: resolveFollowersCount({ ...entry, ...user }),
        firstName: safeTrim(user.first_name),
        lastName: safeTrim(user.last_name),
        age: toNumberOrNull(user.age),
        ageVisible: toBooleanOrNull(pickFirst(user.birth_date_visible, user.age_visible)),
        genderIdentity: safeTrim(pickFirst(user.gender_identity, user.gender)),
        genderIdentityVisible: toBooleanOrNull(pickFirst(user.gender_identity_visible, user.gender_visible)),
      };
    })
    .filter(isNonNullSocialUser);
}

function isNonNullSocialUser(user: SocialUser | null): user is SocialUser {
  return user !== null;
}

function buildUserFollowingEndpoint(username: string): string {
  return PROFILE_USER_FOLLOWING_ENDPOINT_TEMPLATE.replace("{username}", encodeURIComponent(username));
}

function logFollowingDebug(label: string, value: unknown): void {
  if (process.env.NODE_ENV === "production") return;
  console.info(label, value);
}

function logActivityDebug(label: string, value: unknown): void {
  if (process.env.NODE_ENV === "production") return;
  console.info(label, value);
}

function getPublicCommentReactionItems(items: SocialActivityItem[]): SocialActivityItem[] {
  return items.filter((item) => {
    const normalizedActivityType = item.activityType?.trim().toLocaleLowerCase() || "";
    return normalizedActivityType === "public_comment_reaction";
  });
}

function logPublicCommentReactionDebug(label: string, items: SocialActivityItem[]): void {
  const reactionItems = getPublicCommentReactionItems(items);
  logActivityDebug(label, {
    count: reactionItems.length,
    items: reactionItems.map((item) => ({
      id: item.id,
      userUsername: item.user.username,
      reactionActorUsername: item.reactionActorUsername ?? null,
      likedCommentAuthorUsername: item.likedCommentAuthorUsername ?? null,
      isGivenReaction: item.isGivenReaction ?? null,
      isReceivedReaction: item.isReceivedReaction ?? null,
      activityType: item.activityType ?? null,
    })),
  });
}

async function getMyUsername(): Promise<string | null> {
  const payload = await apiFetch(PROFILE_ME_ENDPOINT);
  const me = toRecord(payload);
  return safeTrim(pickFirst(me?.username, me?.user_name, me?.name));
}

async function tryFollowingEndpoints(): Promise<SocialUser[]> {
  const fetchFollowingFromEndpoint = async (endpoint: string): Promise<SocialUser[]> => {
    const payload = await apiFetch(endpoint);
    const parsed = parseFollowingUsers(payload);
    logFollowingDebug("FOLLOWING ENDPOINT USED:", endpoint);
    logFollowingDebug("FOLLOWING RAW PAYLOAD:", payload);
    logFollowingDebug("FOLLOWING PARSED USERS:", parsed);
    return parsed;
  };

  try {
    return await fetchFollowingFromEndpoint(PROFILE_ME_FOLLOWING_ENDPOINT);
  } catch (error) {
    if (!(error instanceof ApiError) || ![404, 405, 422].includes(error.status)) throw error;
  }

  try {
    return await fetchFollowingFromEndpoint(PROFILE_LEGACY_ME_FOLLOWING_ENDPOINT);
  } catch (error) {
    if (!(error instanceof ApiError) || ![404, 405, 422].includes(error.status)) throw error;
  }

  try {
    const username = await getMyUsername();
    if (!username) return [];
    return await fetchFollowingFromEndpoint(buildUserFollowingEndpoint(username));
  } catch (error) {
    if (error instanceof ApiError && [404, 405, 422].includes(error.status)) return [];
    throw error;
  }
}

export async function getSocialActivity(
  tab: SocialActivityScope,
  nextEndpoint: string | null = null,
  signal?: AbortSignal,
  activityType?: "rating" | "public_comment" | "public_comment_reaction",
): Promise<PaginatedSocialActivity> {
  const usernameScope = parseUserScope(tab);
  const isMyActivityScope = tab === "me";

  if (isMyActivityScope && activityType && !nextEndpoint) {
    const myUsername = await getMyUsername();
    if (!myUsername) return { items: [], next: null };

    const endpoint = `${buildUserActivityEndpoint(myUsername)}?${new URLSearchParams({ activity_type: activityType }).toString()}`;
    const payload = await apiFetch(endpoint, { signal });
    const parsed = parseSocialActivity(payload);

    return {
      items: filterUsernameScopedActivity(parsed.items, myUsername),
      next: parsed.next ? normalizeActivityNextEndpoint(parsed.next) : null,
    };
  }

  if (isMyActivityScope && !nextEndpoint) {
    let myUsername: string | null = null;
    try {
      myUsername = await getMyUsername();
    } catch {
      myUsername = null;
    }

    const attempts: string[] = [];
    attempts.push(`${PROFILE_FEED_ACTIVITY_ENDPOINT}?${new URLSearchParams({ scope: "me" }).toString()}`);
    attempts.push(PROFILE_FEED_ACTIVITY_ENDPOINT);
    if (myUsername) {
      attempts.push(buildUserActivityEndpoint(myUsername));
    }

    for (const endpoint of attempts) {
      try {
        const payload = await apiFetch(endpoint, { signal });
        const parsed = parseSocialActivity(payload);
        logPublicCommentReactionDebug("MY ACTIVITY public_comment_reaction BEFORE filterUsernameScopedActivity", parsed.items);
        const scopedItems = myUsername ? filterUsernameScopedActivity(parsed.items, myUsername) : parsed.items;
        logPublicCommentReactionDebug("MY ACTIVITY public_comment_reaction AFTER filterUsernameScopedActivity", scopedItems);
        if (scopedItems.length === 0) {
          logActivityDebug("MY ACTIVITY ENDPOINT had no scoped items, trying next endpoint:", endpoint);
          continue;
        }

        logActivityDebug("MY ACTIVITY ENDPOINT USED:", endpoint);
        return {
          items: scopedItems,
          next: parsed.next ? normalizeActivityNextEndpoint(parsed.next) : null,
        };
      } catch (error) {
        if (error instanceof ApiError && [400, 404, 405, 422].includes(error.status)) {
          continue;
        }
        throw error;
      }
    }

    return { items: [], next: null };
  }

  if (usernameScope && !nextEndpoint) {
    if (activityType) {
      const endpoint = `${buildUserActivityEndpoint(usernameScope)}?${new URLSearchParams({ activity_type: activityType }).toString()}`;
      const payload = await apiFetch(endpoint, { signal });
      const parsed = parseSocialActivity(payload);

      return {
        // The username activity endpoint is already scoped by the backend. Reaction
        // payloads do not consistently repeat that username in their actor fields.
        items: activityType === "public_comment_reaction" ? parsed.items : filterUsernameScopedActivity(parsed.items, usernameScope),
        next: parsed.next ? normalizeActivityNextEndpoint(parsed.next) : null,
      };
    }

    const attempts = [
      buildUserActivityEndpoint(usernameScope),
      `${PROFILE_FEED_ACTIVITY_ENDPOINT}?${new URLSearchParams({ username: usernameScope }).toString()}`,
      `${PROFILE_FEED_ACTIVITY_ENDPOINT}?${new URLSearchParams({ scope: tab }).toString()}`,
    ];

    for (const endpoint of attempts) {
      try {
        const payload = await apiFetch(endpoint, { signal });
        const parsed = parseSocialActivity(payload);
        logPublicCommentReactionDebug("USERNAME SCOPED ACTIVITY public_comment_reaction BEFORE filterUsernameScopedActivity", parsed.items);
        const scopedItems = filterUsernameScopedActivity(parsed.items, usernameScope);
        logPublicCommentReactionDebug("USERNAME SCOPED ACTIVITY public_comment_reaction AFTER filterUsernameScopedActivity", scopedItems);
        if (scopedItems.length === 0) {
          continue;
        }

        return {
          items: scopedItems,
          next: parsed.next ? normalizeActivityNextEndpoint(parsed.next) : null,
        };
      } catch (error) {
        if (error instanceof ApiError && [400, 404, 405, 422].includes(error.status)) {
          continue;
        }
        throw error;
      }
    }

    return { items: [], next: null };
  }

  const endpoint = nextEndpoint || buildActivityScopeEndpoint(tab);
  let payload: unknown;

  try {
    payload = await apiFetch(endpoint, { signal });
  } catch (error) {
    if (isMyActivityScope && error instanceof ApiError && [400, 404, 422].includes(error.status)) {
      return { items: [], next: null };
    }
    throw error;
  }
  const parsed = parseSocialActivity(payload);
  const items = usernameScope ? filterUsernameScopedActivity(parsed.items, usernameScope) : parsed.items;

  return {
    items,
    next: parsed.next ? normalizeActivityNextEndpoint(parsed.next) : null,
  };
}

export async function getMyMessages(nextEndpoint: string | null = null, signal?: AbortSignal): Promise<PaginatedMyMessages> {
  const endpoint = nextEndpoint || PROFILE_ME_MESSAGES_ENDPOINT;
  const payload = await apiFetch(endpoint, { cache: "no-store", signal });
  const parsed = parseMyMessages(payload);

  return {
    items: parsed.items,
    next: parsed.next ? normalizeActivityNextEndpoint(parsed.next) : null,
  };
}

/** Paginated Profile Feed inbox. Legacy callers must keep using getMyMessages. */
export async function getMyMessagesPaginated(nextEndpoint: string | null = null, signal?: AbortSignal): Promise<PaginatedMyMessages> {
  // apiFetch accepts API-relative endpoints, so retain the opaque path/query while
  // removing only an absolute origin (and the API base prefix) returned by DRF.
  const endpoint = nextEndpoint ? normalizeActivityNextEndpoint(nextEndpoint) : PROFILE_ME_MESSAGES_PAGINATED_ENDPOINT;
  const payload = await apiFetch(endpoint, { cache: "no-store", signal });
  const parsed = parseMyMessages(payload, true);
  return {
    items: parsed.items,
    next: parsed.next ? normalizeActivityNextEndpoint(parsed.next) : null,
  };
}

export async function getMyMessagesSummary(signal?: AbortSignal): Promise<MyMessagesSummary> {
  const payload = await apiFetch(PROFILE_ME_MESSAGES_SUMMARY_ENDPOINT, { signal });
  const record = toRecord(payload);

  return {
    hasUnreadMessages: Boolean(record?.has_unread_messages),
    unreadCount: toNonNegativeInteger(record?.unread_count),
    totalMessages: toNonNegativeInteger(record?.total_messages),
  };
}

export async function markMyMessagesAsRead(signal?: AbortSignal): Promise<number> {
  const payload = await apiFetch(PROFILE_ME_MESSAGES_MARK_AS_READ_ENDPOINT, {
    method: "POST",
    signal,
  });

  return toNonNegativeInteger(toRecord(payload)?.updated);
}

function normalizeNotificationTargetTab(value: unknown): NotificationTargetTab | null {
  const normalized = safeTrim(value)?.toLocaleLowerCase();
  if (!normalized) return null;
  if (normalized === "activity") return "activity";
  if (normalized === "private_inbox" || normalized === "messages") return "private_inbox";
  if (
    [
      "friend_request",
      "friendship_request",
      "friend_request_received",
      "pending_friend_request",
      "friend_requests_pending",
      "friend_requests",
      "pending_friends",
      "pending",
    ].includes(normalized)
  ) {
    return "friend_requests_pending";
  }
  return null;
}

function isFriendRequestNotification(record: Record<string, unknown>): boolean {
  return [record.activity_type, record.activityType, record.notification_type, record.type].some(
    (value) => normalizeNotificationTargetTab(value) === "friend_requests_pending",
  );
}

function toNotificationActorUsername(record: Record<string, unknown>): string | null {
  const actorRecord =
    toRecord(pickFirst(record.actor, record.sender, record.from_user, record.requester, record.user)) ||
    toRecord(toRecord(record.object)?.user) ||
    toRecord(toRecord(record.data)?.user);

  return safeTrim(
    pickFirst(
      actorRecord?.username,
      actorRecord?.user_name,
      actorRecord?.name,
      record.actor_username,
      record.sender_username,
      record.from_username,
      record.username,
    ),
  );
}

function toNotificationActorId(record: Record<string, unknown>): string | number | null {
  const actorRecord = toRecord(record.actor);
  const senderRecord = toRecord(record.sender);
  const fromUserRecord = toRecord(record.from_user);
  const rawActorId = pickFirst(actorRecord?.id, senderRecord?.id, fromUserRecord?.id);

  if (typeof rawActorId === "number" && Number.isFinite(rawActorId)) return rawActorId;
  return safeTrim(rawActorId);
}

function toNotificationDirectedCommentId(record: Record<string, unknown>): string | number | null {
  const objectRecord = toRecord(record.object);
  const rawCommentId = pickFirst(
    objectRecord?.comment_id,
    objectRecord?.commentId,
    objectRecord?.directed_comment_id,
    objectRecord?.message_id,
  );

  if (typeof rawCommentId === "number" && Number.isFinite(rawCommentId)) return rawCommentId;
  return safeTrim(rawCommentId);
}

function toNotificationItem(value: unknown, index: number): MyNotificationItem | null {
  const record = toRecord(value);
  if (!record) return null;

  const rawId = pickFirst(record.notification_id, record.notificationId, record.id, record.uuid);
  const id = normalizeNotificationId(rawId) ?? `${FALLBACK_NOTIFICATION_ID_PREFIX}${index}`;
  const routingFields = normalizeNotificationRoutingFields(record);
  const normalizedActivityType = safeTrim(pickFirst(record.activity_type, record.activityType, record.type, record.notification_type))?.toLocaleLowerCase();
  const isFriendRequest = isFriendRequestNotification(record);

  const actorUsername = toNotificationActorUsername(record);
  const text =
    isFriendRequest
      ? `Tienes una solicitud de amistad de @${actorUsername || "Usuario"}`
      : safeTrim(pickFirst(record.text, record.message, record.title, record.description, record.label)) || "Tienes una notificación pendiente";
  const targetTabFromPayload = normalizeNotificationTargetTab(
    pickFirst(record.target_tab, record.targetTab, record.destination_tab, record.destinationTab, record.tab),
  );
  const targetTab =
    (isFriendRequest
      ? "friend_requests_pending"
      : targetTabFromPayload ||
        (normalizedActivityType === "private_message" || normalizedActivityType === "private_comment_reaction"
          ? "private_inbox"
          : normalizedActivityType === "public_comment_reaction"
            ? "activity"
            : null));

  if (!targetTab) return null;

  return {
    id,
    type: routingFields.type,
    text: normalizedActivityType === "private_message" && isGroupNotification(record)
      ? `Tienes un mensaje grupal de ${actorUsername || "Usuario"}` : text,
    targetTab,
    movieId: toNotificationMovieId(record),
    actorId: toNotificationActorId(record),
    actorUsername,
    conversationKey: safeTrim(pickFirst(record.conversation_key, toRecord(record.object)?.conversation_key)),
    directedCommentId: toNotificationDirectedCommentId(record),
    commentId: routingFields.commentId,
    videoCommentId: routingFields.videoCommentId,
    reactionType: routingFields.reactionType,
    createdAt: safeTrim(pickFirst(record.created_at, record.createdAt, record.timestamp)),
  };
}

function isNotificationUnread(value: unknown): boolean {
  const record = toRecord(value);
  if (!record) return false;

  const unreadCandidate = pickFirst(record.unread, record.is_unread, record.isUnread);
  if (typeof unreadCandidate === "boolean") {
    return unreadCandidate;
  }

  const readCandidate = pickFirst(record.read, record.is_read, record.isRead, record.was_read, record.wasRead);
  if (typeof readCandidate === "boolean") {
    return !readCandidate;
  }

  return true;
}

export function sortNotificationsNewestFirst(items: MyNotificationItem[]): MyNotificationItem[] {
  return items
    .map((item, index) => ({ item, index, timestamp: item.createdAt ? Date.parse(item.createdAt) : Number.NaN }))
    .sort((left, right) => {
      const leftValid = Number.isFinite(left.timestamp);
      const rightValid = Number.isFinite(right.timestamp);
      if (leftValid && rightValid) return right.timestamp - left.timestamp;
      if (leftValid) return -1;
      if (rightValid) return 1;
      return left.index - right.index;
    })
    .map(({ item }) => item);
}

export function parseNotificationsSummary(payload: unknown): MyNotificationsSummary {
  const root = toRecord(payload);
  const data = toRecord(root?.data);
  const notificationsRaw = pickFirst(
    root?.notifications,
    root?.results,
    root?.items,
    root?.unread_notifications,
    data?.notifications,
    data?.results,
    data?.items,
    data?.unread_notifications,
    [],
  );
  const notifications = sortNotificationsNewestFirst(Array.isArray(notificationsRaw)
    ? notificationsRaw
        .filter((item) => isNotificationUnread(item))
        .map((item, index) => toNotificationItem(item, index))
        .filter((item): item is MyNotificationItem => Boolean(item))
    : []);

  const totalUnread = toNonNegativeInteger(
    pickFirst(root?.total_unread, root?.unread_count, data?.total_unread, data?.unread_count, notifications.length),
  );

  return { totalUnread, items: notifications };
}

export async function getMyNotificationsSummary(signal?: AbortSignal): Promise<MyNotificationsSummary> {
  const payload = await apiFetch(PROFILE_ME_NOTIFICATIONS_ENDPOINT, { signal });
  return parseNotificationsSummary(payload);
}

export async function markNotificationsAsReadBatch(notificationIds: Array<string | number>, signal?: AbortSignal): Promise<number> {
  const validIds = notificationIds
    .map((id) => normalizeNotificationId(id))
    .filter((id): id is string | number => id !== null);
  if (validIds.length === 0) return 0;

  const payload = await apiFetch(NOTIFICATIONS_MARK_READ_BATCH_ENDPOINT, {
    method: "POST",
    body: JSON.stringify({ ids: validIds }),
    signal,
  });

  const payloadRecord = toRecord(payload);
  const explicitUpdated = toNonNegativeInteger(payloadRecord?.updated);
  const updatedNotifications = toNonNegativeInteger(payloadRecord?.updated_notifications);

  return explicitUpdated || updatedNotifications || validIds.length;
}

export async function markNotificationsContextRead(context: NotificationContext, signal?: AbortSignal): Promise<number> {
  const payload = await apiFetch(NOTIFICATIONS_MARK_CONTEXT_READ_ENDPOINT, {
    method: "POST",
    body: JSON.stringify({ context }),
    signal,
  });

  const payloadRecord = toRecord(payload);
  const explicitUpdated = toNonNegativeInteger(payloadRecord?.updated);
  const updatedNotifications = toNonNegativeInteger(payloadRecord?.updated_notifications);

  return explicitUpdated || updatedNotifications;
}

export async function markAllNotificationsAsRead(signal?: AbortSignal): Promise<number> {
  const payload = await apiFetch(NOTIFICATIONS_MARK_ALL_READ_ENDPOINT, {
    method: "POST",
    signal,
  });

  const payloadRecord = toRecord(payload);
  const explicitUpdated = toNonNegativeInteger(payloadRecord?.updated);
  const updatedNotifications = toNonNegativeInteger(payloadRecord?.updated_notifications);

  return explicitUpdated || updatedNotifications;
}
