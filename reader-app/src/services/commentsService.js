import apiService from "./apiService";

class CommentsService {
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
