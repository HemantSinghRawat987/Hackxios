import React from 'react';

interface SkeletonProps {
    className?: string;
    variant?: 'text' | 'circular' | 'rectangular';
    width?: string | number;
    height?: string | number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
    className = '',
    variant = 'rectangular',
    width,
    height = '1rem'
}) => {
    const baseClasses = 'skeleton bg-slate-200 animate-pulse';

    const variantClasses = {
        text: 'rounded',
        circular: 'rounded-full',
        rectangular: 'rounded-lg'
    };

    const style = {
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height
    };

    return (
        <div
            className={`${baseClasses} ${variantClasses[variant]} ${className}`}
            style={style}
        />
    );
};

// Card skeleton for loading states
export const CardSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
    <div className={`bg-white rounded-xl border border-slate-200 p-6 ${className}`}>
        <div className="flex items-center gap-4 mb-4">
            <Skeleton variant="circular" width={48} height={48} />
            <div className="flex-1">
                <Skeleton width="60%" height={20} className="mb-2" />
                <Skeleton width="40%" height={14} />
            </div>
        </div>
        <Skeleton height={80} className="mb-4" />
        <div className="flex gap-2">
            <Skeleton width={80} height={32} />
            <Skeleton width={80} height={32} />
        </div>
    </div>
);

// Stats skeleton
export const StatSkeleton: React.FC = () => (
    <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-center justify-between">
        <div>
            <Skeleton width={120} height={14} className="mb-2" />
            <Skeleton width={60} height={32} />
        </div>
        <Skeleton variant="circular" width={48} height={48} />
    </div>
);

// Table skeleton
export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100">
            <Skeleton width={200} height={24} />
        </div>
        <div className="divide-y divide-slate-100">
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="p-4 flex items-center gap-4">
                    <Skeleton width="25%" height={16} />
                    <Skeleton width="35%" height={16} />
                    <Skeleton width="20%" height={16} />
                    <Skeleton width={60} height={24} />
                </div>
            ))}
        </div>
    </div>
);
