import React, { useRef, useEffect, useState } from 'react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface AutoScrollingScrollAreaProps extends React.ComponentPropsWithoutRef<typeof ScrollArea> {
  scrollSpeed?: number; // pixels per interval
  intervalTime?: number; // ms
}

const AutoScrollingScrollArea = React.forwardRef<
  React.ElementRef<typeof ScrollArea>,
  AutoScrollingScrollAreaProps
>(({ children, className, scrollSpeed = 1, intervalTime = 50, ...props }, ref) => {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    let scrollInterval: NodeJS.Timeout;

    const startScrolling = () => {
      scrollInterval = setInterval(() => {
        if (scrollAreaRef.current && !isHovered) {
          // Find the actual viewport element within the ScrollArea
          const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
          if (viewport) {
            // DEBUG LOGS
            // console.log('AutoScrollingScrollArea Debug:');
            // console.log('  scrollHeight:', viewport.scrollHeight);
            // console.log('  clientHeight:', viewport.clientHeight);
            // console.log('  scrollTop:', viewport.scrollTop);
            // console.log('  isOverflowing:', viewport.scrollHeight > viewport.clientHeight);

            if (viewport.scrollHeight > viewport.clientHeight) { // Only scroll if there's actual overflow
              if (viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight) {
                // Reached bottom, scroll to top
                viewport.scrollTop = 0;
              } else {
                viewport.scrollTop += scrollSpeed;
              }
            } else {
              // If not overflowing, ensure scrollTop is 0 and do nothing
              viewport.scrollTop = 0;
            }
          } else {
            // console.log('AutoScrollingScrollArea Debug: Viewport element not found.');
          }
        }
      }, intervalTime);
    };

    startScrolling();

    return () => {
      clearInterval(scrollInterval);
    };
  }, [scrollSpeed, intervalTime, isHovered]);

  return (
    <ScrollArea
      ref={scrollAreaRef} // Pass ref to the ScrollArea root
      className={cn("relative h-full", className)} // Added h-full here
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...props}
    >
      {children}
      <ScrollBar />
    </ScrollArea>
  );
});

AutoScrollingScrollArea.displayName = "AutoScrollingScrollArea";

export default AutoScrollingScrollArea;