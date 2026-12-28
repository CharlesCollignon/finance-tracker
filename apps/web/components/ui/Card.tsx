import { cn } from "@/lib/utils";
import { type HTMLAttributes } from "react";
import { Text } from "@/components/ui/Text";

interface ICardProps extends HTMLAttributes<HTMLDivElement> {
  className?: string;
}

const Card = ({ className, ...props }: ICardProps) => {
  return (
    <div
      className={cn(
        // The card radius, as every other surface holding content: it was
        // the control radius, 10px against the system's 20.
        "inline-block rounded-card border border-border bg-card",
        className,
      )}
      {...props}
    />
  );
};

interface ICardBezelProps extends ICardProps {
  innerClassName?: string;
}

/**
 * A card's ground at the card radius, with its padding on the inside. It was
 * two frames, one in the other; with no edges left it is one ground, and the
 * two class names still say which box they are for.
 */
const CardBezel = ({
  className,
  innerClassName,
  children,
  ...props
}: ICardBezelProps) => {
  return (
    <div className={cn("rounded-card bg-card", className)} {...props}>
      <div className={cn("h-full rounded-card", innerClassName)}>
        {children}
      </div>
    </div>
  );
};

const CardHeader = ({ className, ...props }: ICardProps) => {
  return (
    <div
      className={cn("flex flex-col justify-start p-4", className)}
      {...props}
    />
  );
};

const CardTitle = ({ className, ...props }: ICardProps) => {
  return <Text as="h3" className={cn("mb-1", className)} {...props} />;
};

const CardDescription = ({ className, ...props }: ICardProps) => (
  <p className={cn("text-sm text-muted-foreground", className)} {...props} />
);

const CardContent = ({ className, ...props }: ICardProps) => {
  return <div className={cn("p-4 pt-0", className)} {...props} />;
};

const CardComponent = Object.assign(Card, {
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  Content: CardContent,
  Bezel: CardBezel,
});

export { CardComponent as Card };
