import { ActionLine } from "@/components/ui/ActionLine";

/**
 * Taking away what is on the screen, at the end of it and in words: quiet,
 * on a line of its own, and always asked again before anything goes.
 */
export function RemoveLine({
  label,
  disabled,
  onPress,
}: {
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <ActionLine
      icon="trash-outline"
      label={label}
      danger
      disabled={disabled}
      onPress={onPress}
    />
  );
}
