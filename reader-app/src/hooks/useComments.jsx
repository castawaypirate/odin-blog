import { useAuth } from "../contexts/AuthContext";
import commentsService from "../services/commentsService";
import { toErrors } from "../utils/errors";

export default function useComments() {
  const { withRetry } = useAuth();

  const createComment = async (param, data) => {
    try {
      const response = await withRetry((options) =>
        commentsService.createComment(param, data, options),
      );
      if (response.ok) {
        const result = await response.json();
        return { ok: true, comment: result };
      }

      if (response.refreshResponse) {
        return {
          ok: false,
          status: response.refreshResponse.status,
          errors: [{ msg: response.refreshResponse.msg }],
        };
      }

      const errors = await toErrors(response);
      return { ok: false, status: response.status, errors };
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error(err);
      return {
        ok: false,
        status: 500,
        errors: [{ msg: "Something went wrong" }],
      };
    }
  };

  const editComment = async (params, data) => {
    try {
      const response = await withRetry((options) =>
        commentsService.editReviewComment(params, data, options),
      );
      if (response.ok) {
        const result = await response.json();
        return { ok: true, comment: result };
      }

      if (response.refreshResponse) {
        return {
          ok: false,
          status: response.refreshResponse.status,
          errors: [{ msg: response.refreshResponse.msg }],
        };
      }

      const errors = await toErrors(response);
      return { ok: false, status: response.status, errors };
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error(err);
      return {
        ok: false,
        status: 500,
        errors: [{ msg: "Something went wrong" }],
      };
    }
  };

  const deleteComment = async (params) => {
    try {
      const response = await withRetry((options) =>
        commentsService.deleteComment(params, options),
      );
      if (response.ok) {
        const result = await response.json();
        return { ok: true, comment: result };
      }

      if (response.refreshResponse) {
        return {
          ok: false,
          status: response.refreshResponse.status,
          errors: [{ msg: response.refreshResponse.msg }],
        };
      }

      const errors = await toErrors(response);
      return { ok: false, status: response.status, errors };
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error(err);
      return {
        ok: false,
        status: 500,
        errors: [{ msg: "Something went wrong" }],
      };
    }
  };

  const createReviewComment = async (param, data) => {
    try {
      const response = await withRetry((options) =>
        commentsService.createReviewComment(param, data, options),
      );
      if (response.ok) {
        const result = await response.json();
        return { ok: true, comment: result };
      }

      if (response.refreshResponse) {
        return {
          ok: false,
          status: response.refreshResponse.status,
          errors: [{ msg: response.refreshResponse.msg }],
        };
      }

      const errors = await toErrors(response);
      return { ok: false, status: response.status, errors };
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error(err);
      return {
        ok: false,
        status: 500,
        errors: [{ msg: "Something went wrong" }],
      };
    }
  };

  const editReviewComment = async (params, data) => {
    try {
      const response = await withRetry((options) =>
        commentsService.editReviewComment(params, data, options),
      );
      if (response.ok) {
        const result = await response.json();
        return { ok: true, comment: result };
      }

      if (response.refreshResponse) {
        return {
          ok: false,
          status: response.refreshResponse.status,
          errors: [{ msg: response.refreshResponse.msg }],
        };
      }

      const errors = await toErrors(response);
      return { ok: false, status: response.status, errors };
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error(err);
      return {
        ok: false,
        status: 500,
        errors: [{ msg: "Something went wrong" }],
      };
    }
  };

  const deleteReviewComment = async (params) => {
    try {
      const response = await withRetry((options) =>
        commentsService.deleteReviewComment(params, options),
      );
      if (response.ok) {
        const result = await response.json();
        return { ok: true, comment: result };
      }

      if (response.refreshResponse) {
        return {
          ok: false,
          status: response.refreshResponse.status,
          errors: [{ msg: response.refreshResponse.msg }],
        };
      }

      const errors = await toErrors(response);
      return { ok: false, status: response.status, errors };
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error(err);
      return {
        ok: false,
        status: 500,
        errors: [{ msg: "Something went wrong" }],
      };
    }
  };

  return {
    createComment,
    editComment,
    deleteComment,
    createReviewComment,
    editReviewComment,
    deleteReviewComment,
  };
}
