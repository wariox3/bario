import type { ContenedoresDict } from './contenedores.dict';

export const contenedoresEn: ContenedoresDict = {
  list: {
    title: 'Your companies',
    subtitle: 'Pick a workspace to continue',
    newButton: 'New company',
    supportButton: 'Support access',
    searchPlaceholder: 'Search...',
    enter: 'Enter',
    status: { active: 'Active', inactive: 'Inactive' },
    summary: {
      containers: { one: 'container', other: 'containers' },
      active: { one: 'active', other: 'active' },
    },
    actions: {
      menuLabel: 'Container options',
      invite: 'Invite user',
      edit: 'Edit container',
      updateSubscription: 'Update subscription',
      transfer: 'Transfer container',
      delete: 'Delete container',
      leave: 'Leave company',
      closeSupport: 'Close support',
    },
    leave: {
      title: 'Leave {nombre}',
      message:
        'You will no longer see this company or its data. To come back, the owner will have to invite you again.',
      accept: 'Leave',
      cancel: 'Cancel',
      toasts: {
        success: { title: 'You left the company', desc: 'You no longer have access to {nombre}.' },
        error: { title: 'Could not leave', desc: 'Try again in a moment.' },
      },
    },
    closeSupport: {
      title: 'Close support on {nombre}',
      message:
        'You will stop seeing this company. You can reopen support access whenever you need it.',
      accept: 'Close support',
      cancel: 'Cancel',
      toasts: {
        success: { title: 'Support closed', desc: 'You no longer have access to {nombre}.' },
        error: { title: 'Could not close', desc: 'Try again in a moment.' },
      },
    },
    view: {
      list: 'List view',
      grid: 'Grid view',
    },
    empty: {
      noResults: {
        title: 'No results',
        sub: 'No companies match your search.',
      },
      noContenedores: {
        title: 'No companies',
        sub: 'You do not have any workspaces assigned yet.',
        cta: 'Create first company',
      },
      error: {
        title: 'We could not load your companies',
        sub: 'Check your connection and try again in a moment.',
        cta: 'Retry',
      },
    },
    expired: {
      badge: 'Expired',
      ownerCta: 'Renew subscription',
      memberLocked: 'Only the owner or an admin can renew',
    },
    estado: {
      creando: 'Creating…',
      error: 'Could not be created',
      creandoPaso: 'Creating {paso}…',
    },
    toasts: {
      ready: { title: 'Container ready', desc: '{nombre} is ready to enter.' },
      failed: {
        title: 'The container could not be created',
        desc: 'Something went wrong while setting up {nombre}.',
      },
    },
    lastConnection: 'Last connection',
    roles: {
      propietario: 'Owner',
      administrador: 'Admin',
      miembro: 'Member',
      soporte: 'Support',
    },
  },
  invitaciones: {
    eyebrow: { one: 'Pending invitation', other: '{n} pending invitations' },
    invitedBy: '{nombre} invited you',
    someone: 'Someone',
    accept: 'Join',
    reject: 'Decline',
    confirmReject: 'Decline the invitation?',
    confirmYes: 'Yes, decline',
    confirmNo: 'No',
    more: { one: 'Show 1 more', other: 'Show {n} more' },
    less: 'Show less',
    toasts: {
      acceptError: {
        title: "Couldn't join",
        desc: "The invitation couldn't be accepted. Try again.",
      },
      rejectError: {
        title: "Couldn't decline",
        desc: "The invitation couldn't be declined. Try again.",
      },
    },
  },
  ideas: {
    title: 'What would you like to improve or automate today?',
    subtitle: 'Tell us in your own words. The team reviews it and keeps you posted.',
    placeholder: 'E.g.: Alert me when an invoice is more than 30 days overdue and unpaid',
    required: 'Tell us your idea before sending it.',
    shortcut: 'Ctrl + Enter to send',
    submit: 'Send idea',
    sent: "Received. We'll let you know once the team reviews it.",
    listTitle: 'Your ideas',
    etapas: {
      recibida: 'Received',
      evaluacion: 'Under review',
      respondida: 'Answered',
      cerrada: 'Closed',
    },
    empty: {
      title: "You haven't sent any ideas yet",
      sub: 'Something you repeat by hand every week is a good start.',
    },
    loadError: "We couldn't load your ideas.",
    retry: 'Retry',
    toasts: {
      error: { title: "Couldn't send", desc: "Your idea wasn't sent. Try again in a moment." },
    },
  },
  create: {
    title: 'New company',
    subtitle: 'Configure the new workspace',
    fields: {
      name: 'Company name',
      namePlaceholder: 'Acme Corp',
      mobile: 'Mobile',
      mobilePlaceholder: '3153334455',
      email: 'Email',
      emailPlaceholder: 'contact@company.com',
    },
    validation: {
      nameRequired: 'Name is required.',
      nameMin2: 'Minimum 2 characters.',
      mobileRequired: 'Mobile is required.',
      mobilePattern: 'Enter a valid mobile number.',
      mobileLength: "The number doesn't match a mobile length for the selected country.",
      emailRequired: 'Email is required.',
      emailInvalid: 'Enter a valid email.',
    },
    submit: 'Create company',
    cancel: 'Cancel',
    toasts: {
      success: {
        title: 'Company created',
        desc: "We're setting it up; we'll let you know when it's ready.",
      },
      error: { title: 'Creation error', desc: 'Could not create the container. Try again.' },
    },
  },
  edit: {
    title: 'Edit container',
    subtitle: 'Update the container details',
    submit: 'Save changes',
    cancel: 'Cancel',
    toasts: {
      success: { title: 'Company updated', desc: 'Changes were saved successfully.' },
      error: { title: 'Update error', desc: 'Could not update the company. Try again.' },
    },
    image: {
      title: 'Company image',
      description: 'Replaces the initial in the company list.',
      upload: 'Upload image',
      change: 'Change image',
      remove: 'Remove',
      hint: 'JPG, PNG or WEBP, up to 5 MB. Saved as soon as you pick it.',
      tileLabel: 'Choose an image for {nombre}',
      uploading: 'Uploading image…',
      errors: {
        type: 'The file is not a JPG, PNG or WEBP image.',
        size: 'The image is larger than 5 MB.',
        upload: 'Could not upload the image. Try again.',
        remove: 'Could not remove the image. Try again.',
      },
    },
  },
  transfer: {
    title: 'Transfer container',
    subtitle: 'Hand ownership over to another member.',
    warning:
      'You will no longer own {nombre} and will stay on as an admin. Only the new owner will be able to delete it or transfer it again. Invitations you sent that are still pending will be cancelled.',
    memberLabel: 'New owner',
    memberPlaceholder: 'Choose a member',
    searchPlaceholder: 'Search by name or email',
    empty: 'No one to transfer to: invite someone to the company first.',
    passwordLabel: 'Your password',
    passwordPlaceholder: 'Confirm with your password',
    sinClave: {
      desc: 'Transferring is confirmed with your password, and your account signs in with Google, so it does not have one yet.',
      crear: 'Create a password',
      motivo: 'To transfer the company you need a password.',
    },
    validation: {
      memberRequired: 'Choose who to transfer the company to.',
      passwordRequired: 'Enter your password to confirm.',
    },
    genericError: 'Could not transfer the container. Try again.',
    loadError: 'Could not load the members. Try again.',
    retry: 'Retry',
    submit: 'Transfer',
    cancel: 'Cancel',
    success: {
      title: 'Container transferred',
      desc: '{nombre} is now the owner. You stayed on as an admin.',
    },
  },
  delete: {
    title: 'Delete container',
    subtitle: 'This action is permanent and cannot be undone.',
    warning: 'All data associated with this container will be permanently deleted.',
    containerLabel: 'Container to delete',
    confirmLabel: 'To confirm, type the exact name of the container',
    confirmError: 'The name does not match.',
    submit: 'Delete',
    cancel: 'Cancel',
    toasts: {
      success: { title: 'Container deleted', desc: 'The container was deleted successfully.' },
      error: { title: 'Deletion error', desc: 'Could not delete the container. Try again.' },
    },
  },
  invite: {
    title: 'Invite to container',
    subtitle: 'Share this workspace with your team by email.',
    tabs: { members: 'Members', pending: 'Invitations' },
    form: {
      label: 'Invitee email',
      placeholder: 'name@company.com',
      invalid: 'Enter a valid email.',
      submit: 'Send invitation',
      sending: 'Sending…',
    },
    pending: {
      estados: { P: 'Pending', A: 'Accepted', R: 'Rejected' },
      count: { one: 'invitation', other: 'invitations' },
      empty: {
        title: 'No invitations',
        sub: 'Invitations you send will appear here.',
      },
      toasts: {
        loadError: {
          title: 'Failed to load invitations',
          desc: 'We could not fetch the pending invitations.',
        },
      },
    },
    members: {
      title: 'Members',
      count: { one: 'member', other: 'members' },
      empty: {
        title: 'No one else yet',
        sub: 'Invite someone by email and they will appear here.',
      },
      you: 'you',
      roles: {
        propietario: 'Owner',
        administrador: 'Admin',
        soporte: 'Support',
        miembro: 'Member',
      },
      removeAria: 'Remove member',
    },
    remove: {
      title: 'Remove member',
      desc: 'They will lose access to the container. This cannot be undone.',
      confirm: 'Remove',
      cancel: 'Cancel',
    },
    close: 'Close',
    toasts: {
      sent: {
        title: 'Invitation sent',
        desc: 'We emailed them to join the container.',
      },
      sendError: {
        title: 'Could not invite',
        desc: 'Try again in a moment.',
      },
      removed: {
        title: 'Member removed',
        desc: 'They no longer have access to the container.',
      },
      removeError: {
        title: 'Could not remove',
        desc: 'Try again in a moment.',
      },
      loadError: {
        title: 'Failed to load members',
        desc: 'We could not fetch the member list.',
      },
    },
  },
  support: {
    title: 'Support access',
    subtitle: 'Add a company to your list without an invitation.',
    field: 'Company',
    placeholder: 'Search by name or schema',
    required: 'Select a company.',
    mfaRequired:
      'To enter as support you need multi-factor authentication enabled on your account.',
    note: 'You will join as a member with full access. Access does not expire: it ends when you leave the company.',
    submit: 'Add',
    cancel: 'Cancel',
    toasts: {
      success: { title: 'Company added', desc: '{nombre} is now in your list.' },
      error: { title: 'Could not add', desc: 'Try again in a moment.' },
    },
  },
};
