import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme } from '@/store/slices/themeSlice';

export function useThemeInit() {
  const { darkMode } = useSelector((state) => state.theme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);
}

export function useThemeToggle() {
  const dispatch = useDispatch();
  const { darkMode } = useSelector((state) => state.theme);
  return { darkMode, toggle: () => dispatch(toggleTheme()) };
}
