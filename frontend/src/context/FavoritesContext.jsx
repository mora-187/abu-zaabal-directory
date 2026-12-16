import {
    createContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

import { useAuth } from './useAuth';
import { apiRequest } from '../services/api';

export const FavoritesContext = createContext(null);

function createInitialState(session) {
    return {
        session,
        favorites: [],
        loading: Boolean(session),
        error: '',
        actionError: null,
        pendingProviderId: null,
    };
}

export function FavoritesProvider({ children }) {
    const {
        user,
        token,
        isAuthenticated,
        loading: authLoading,
    } = useAuth();

    const userId = user?.id || user?._id;

    const session = useMemo(() => {
        if (!isAuthenticated || !userId || !token) {
            return null;
        }

        return { userId, token };
    }, [isAuthenticated, userId, token]);

    const [state, setState] = useState(() =>
        createInitialState(session)
    );

    const [reloadKey, setReloadKey] = useState(0);

    const requestPending = useRef(null);

    const currentState =
        state.session === session
            ? state
            : createInitialState(session);

    const {
        favorites,
        loading,
        error,
        actionError,
        pendingProviderId,
    } = currentState;

    // تحميل المفضلة عند تسجيل الدخول أو تغيير الحساب
    useEffect(() => {
        let active = true;

        setState(createInitialState(session));

        if (!session) {
            return;
        }

        const loadFavorites = async () => {
            try {
                const data = await apiRequest(
                    '/users/me/favorites',
                    { auth: true }
                );

                if (!Array.isArray(data?.favorites)) {
                    throw new Error(
                        'استجابة المفضلة غير صحيحة'
                    );
                }

                if (active) {
                    setState((prev) =>
                        prev.session === session
                            ? {
                                ...prev,
                                favorites: data.favorites.filter(
                                    (provider) => provider?._id
                                ),
                                loading: false,
                                error: '',
                            }
                            : prev
                    );
                }
            } catch (err) {
                if (active) {
                    setState((prev) =>
                        prev.session === session
                            ? {
                                ...prev,
                                loading: false,
                                error:
                                    err.message ||
                                    'تعذر تحميل المفضلة',
                            }
                            : prev
                    );
                }
            }
        };

        loadFavorites();

        return () => {
            active = false;
        };
    }, [session, reloadKey]);

    // استخراج معرفات مقدمي الخدمات
    const favoriteIds = favorites.map(
        (provider) => String(provider._id)
    );

    // تحديد حالة المفضلة
    const isFavorite = (providerId) => {
        return favoriteIds.includes(String(providerId));
    };

    // إضافة أو حذف مقدم خدمة
    const toggleFavorite = async (providerId) => {
        if (
            !session ||
            authLoading ||
            loading ||
            error ||
            requestPending.current?.session === session
        ) {
            return false;
        }

        const id = String(providerId);

        const request = { session };

        requestPending.current = request;

        setState((prev) =>
            prev.session === session
                ? {
                    ...prev,
                    pendingProviderId: id,
                    actionError: null,
                }
                : prev
        );

        try {
            const alreadyFavorite = isFavorite(id);

            const data = await apiRequest(
                `/users/me/favorites/${id}`,
                {
                    method: alreadyFavorite
                        ? 'DELETE'
                        : 'POST',
                    auth: true,
                }
            );

            if (!Array.isArray(data?.favorites)) {
                throw new Error(
                    'استجابة المفضلة غير صحيحة'
                );
            }

            setState((prev) =>
                prev.session === session
                    ? {
                        ...prev,
                        favorites: data.favorites.filter(
                            (provider) => provider?._id
                        ),
                    }
                    : prev
            );

            return true;
        } catch (err) {
            setState((prev) =>
                prev.session === session
                    ? {
                        ...prev,
                        actionError: {
                            providerId: id,
                            message:
                                err.message ||
                                'تعذر تحديث المفضلة',
                        },
                    }
                    : prev
            );

            return false;
        } finally {
            if (requestPending.current === request) {
                requestPending.current = null;
            }

            setState((prev) =>
                prev.session === session
                    ? {
                        ...prev,
                        pendingProviderId: null,
                    }
                    : prev
            );
        }
    };

    // إعادة محاولة تحميل المفضلة
    const reloadFavorites = () => {
        if (
            !session ||
            loading ||
            requestPending.current?.session === session
        ) {
            return;
        }

        setState((prev) =>
            prev.session === session
                ? {
                    ...prev,
                    loading: true,
                    error: '',
                    actionError: null,
                }
                : prev
        );

        setReloadKey((prev) => prev + 1);
    };

    const value = {
        favorites,
        favoriteIds,
        isFavorite,
        toggleFavorite,
        loading: authLoading || loading,
        error,
        actionError,
        pendingProviderId,
        reloadFavorites,
        isAuthenticated: Boolean(session),
    };

    return (
        <FavoritesContext.Provider value={value}>
            {children}
        </FavoritesContext.Provider>
    );
}