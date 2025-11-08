"use client";

interface SeparatorWithTextProps {
  label: string;
  parentBgColor: string;
}

export const SeparatorWithText: React.FC<SeparatorWithTextProps> = ({
  label,
  parentBgColor,
}) => {
  return (
    <div className="relative p-5 w-full">
      <div 
        className="
          absolute 
          inset-0 
          flex 
          items-center
        "
      >
      <div className="w-full border-t border-primary" />
      </div>
      <div className="relative flex justify-center text-sm">
        <span className={`${parentBgColor} px-2 text-primary-500 text-md`}>
          {label}
        </span>
      </div>
    </div>
  )
};
