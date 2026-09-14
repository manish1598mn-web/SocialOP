import React, { useState } from 'react';
import { Button, type ButtonProps } from './Button';

export interface ButtonLoadingProps extends Omit<ButtonProps, 'onClick'> {
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => Promise<any> | void;
  loadingText?: string;
}

export const ButtonLoading: React.FC<ButtonLoadingProps> = ({
  children,
  onClick,
  loading: controlledLoading,
  loadingText = 'Processing...',
  disabled,
  ...props
}) => {
  const [internalLoading, setInternalLoading] = useState(false);
  const isLoading = controlledLoading !== undefined ? controlledLoading : internalLoading;

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!onClick || isLoading) return;
    try {
      const res = onClick(e);
      if (res && typeof (res as Promise<any>).then === 'function') {
        setInternalLoading(true);
        await res;
      }
    } finally {
      setInternalLoading(false);
    }
  };

  return (
    <Button
      {...props}
      loading={isLoading}
      loadingText={loadingText}
      disabled={disabled || isLoading}
      onClick={handleClick}
    >
      {children}
    </Button>
  );
};
