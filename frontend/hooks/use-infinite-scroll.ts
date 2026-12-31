import { useEffect, useRef } from "react";

export function useInfiniteScroll(
  callback: () => void
) {

  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {

    const element = ref.current;

    if (!element) return;


    const observer = new IntersectionObserver(
      ([entry]) => {
        if(entry.isIntersecting){
          callback();
        }
      }
    );


    observer.observe(element);


    return () => {
      observer.disconnect();
    };

  }, [callback]);


  return ref;
}