import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useToast, useToastStore } from '../hooks/useToast';

describe('useToast hook & ToastStore', () => {
  beforeEach(() => {
    act(() => {
      useToastStore.getState().clearToasts();
    });
  });

  it('should show toast and add it to store', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.success('Task created successfully', 'Success');
    });

    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0]?.message).toBe('Task created successfully');
    expect(result.current.toasts[0]?.type).toBe('success');
    expect(result.current.toasts[0]?.title).toBe('Success');
  });

  it('should support multiple toasts', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.info('First info');
      result.current.error('Second error');
      result.current.warning('Third warning');
    });

    expect(result.current.toasts).toHaveLength(3);
    expect(result.current.toasts[0]?.message).toBe('First info');
    expect(result.current.toasts[1]?.message).toBe('Second error');
    expect(result.current.toasts[2]?.message).toBe('Third warning');
  });

  it('should dismiss specific toast by ID', () => {
    const { result } = renderHook(() => useToast());

    let toastId = '';
    act(() => {
      toastId = result.current.info('Test dismiss');
    });

    expect(result.current.toasts).toHaveLength(1);

    act(() => {
      result.current.dismiss(toastId);
    });

    expect(result.current.toasts).toHaveLength(0);
  });
});
