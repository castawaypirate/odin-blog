import apiService from "./apiService";

class CommentsService {
  createComment(param, data, options) {
    const response = apiService.post(`/posts/${param}/comments`, data, options);
    return response;
  }

  editComment(params, data, options) {
    const response = apiService.put(
      `/posts/${params.postId}/comments/${params.commentId}`,
      data,
      options,
    );
    return response;
  }

  deleteComment(params, options) {
    const response = apiService.delete(
      `/posts/${params.postId}/comments/${params.commentId}`,
      options,
    );
    return response;
  }

  createReviewComment(param, data, options) {
    const response = apiService.post(
      `/review/${param}/comments`,
      data,
      options,
    );
    return response;
  }

  editReviewComment(params, data, options) {
    const response = apiService.put(
      `/review/${params.postId}/comments/${params.commentId}`,
      data,
      options,
    );
    return response;
  }

  deleteReviewComment(params, options) {
    const response = apiService.delete(
      `/review/${params.postId}/comments/${params.commentId}`,
      options,
    );
    return response;
  }
}

export default new CommentsService();
