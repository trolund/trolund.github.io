import Link from 'next/link';
import type { ComponentPropsWithoutRef } from 'react';

// Let the router prepare the destination before React takes the transition snapshots.
export default function LinkTransition(props: ComponentPropsWithoutRef<typeof Link>) {
  return <Link transitionTypes={['site-navigation']} {...props} />;
}
