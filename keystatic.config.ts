import { config, fields, collection, singleton } from '@keystatic/core';

// The deployed admin commits to GitHub; `npm run dev` edits the files on disk.
// `npm run dev:github` opts a local server into GitHub mode (see docs/keystatic-github.md).
const useGitHub = import.meta.env.PROD || import.meta.env.PUBLIC_KEYSTATIC_STORAGE === 'github';

export default config({
  storage: useGitHub
    ? { kind: 'github', repo: { owner: 'cwray-tech', name: 'chriswray.dev' } }
    : { kind: 'local' },
  collections: {
    projects: collection({
      label: 'Projects',
      slugField: 'title',
      path: 'content/projects/*',
      format: { contentField: 'body' },
      entryLayout: 'content',
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        summary: fields.text({ label: 'Summary', multiline: true }),
        role: fields.text({ label: 'Role' }),
        status: fields.select({
          label: 'Status',
          options: [
            { label: 'Active', value: 'Active' },
            { label: 'Shipped', value: 'Shipped' },
            { label: 'Experimental', value: 'Experimental' },
          ],
          defaultValue: 'Active',
        }),
        type: fields.select({
          label: 'Type',
          options: [
            { label: 'Product', value: 'Product' },
            { label: 'Marketing site', value: 'Marketing site' },
            { label: 'Tool', value: 'Tool' },
            { label: 'Open source', value: 'Open source' },
          ],
          defaultValue: 'Product',
        }),
        featured: fields.checkbox({ label: 'Featured', defaultValue: false }),
        featuredOrder: fields.integer({ label: 'Featured order', defaultValue: 99 }),
        stack: fields.array(fields.text({ label: 'Technology' }), {
          label: 'Stack',
          itemLabel: (props) => props.value || 'Technology',
        }),
        links: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            url: fields.url({ label: 'URL' }),
          }),
          {
            label: 'Links',
            itemLabel: (props) => props.fields.label.value || 'Link',
          },
        ),
        cover: fields.image({
          label: 'Cover',
          directory: 'public/images/projects',
          publicPath: '/images/projects/',
        }),
        gallery: fields.array(
          fields.image({
            label: 'Image',
            directory: 'public/images/projects',
            publicPath: '/images/projects/',
          }),
          {
            label: 'Gallery',
            itemLabel: () => 'Image',
          },
        ),
        seo: fields.object({
          title: fields.text({ label: 'SEO title' }),
          description: fields.text({ label: 'SEO description', multiline: true }),
        }),
        body: fields.markdoc({ label: 'Case study' }),
      },
    }),
    posts: collection({
      label: 'Posts',
      slugField: 'title',
      path: 'content/posts/*',
      format: { contentField: 'body' },
      entryLayout: 'content',
      columns: ['title', 'publishedDate'],
      schema: {
        title: fields.slug({ name: { label: 'Title', validation: { isRequired: true } } }),
        summary: fields.text({
          label: 'Summary',
          description: 'Shown on the post card and at the top of the post.',
          multiline: true,
        }),
        publishedDate: fields.date({
          label: 'Published date',
          defaultValue: { kind: 'today' },
          validation: { isRequired: true },
        }),
        cover: fields.image({
          label: 'Cover',
          directory: 'public/images/posts',
          publicPath: '/images/posts/',
        }),
        coverAlt: fields.text({
          label: 'Cover alt text',
          description: 'Describe the cover image, or leave blank if it is decorative.',
        }),
        seo: fields.object({
          title: fields.text({ label: 'SEO title' }),
          description: fields.text({ label: 'SEO description', multiline: true }),
        }),
        body: fields.markdoc({
          label: 'Post',
          options: {
            image: {
              directory: 'public/images/posts',
              publicPath: '/images/posts/',
            },
          },
        }),
      },
    }),
  },
  singletons: {
    site: singleton({
      label: 'Site settings',
      path: 'content/settings/site',
      schema: {
        title: fields.text({ label: 'Site title' }),
        tagline: fields.text({ label: 'Tagline' }),
        defaultSeoTitle: fields.text({ label: 'Default SEO title' }),
        defaultSeoDescription: fields.text({
          label: 'Default SEO description',
          multiline: true,
        }),
        email: fields.text({ label: 'Email' }),
        github: fields.url({ label: 'GitHub URL' }),
        linkedin: fields.url({ label: 'LinkedIn URL', validation: { isRequired: false } }),
      },
    }),
    header: singleton({
      label: 'Header',
      path: 'content/settings/header',
      schema: {
        links: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            href: fields.text({ label: 'Href' }),
          }),
          {
            label: 'Nav links',
            itemLabel: (props) => props.fields.label.value || 'Link',
          },
        ),
      },
    }),
    footer: singleton({
      label: 'Footer',
      path: 'content/settings/footer',
      schema: {
        copyright: fields.text({ label: 'Copyright line' }),
        links: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            href: fields.text({ label: 'Href' }),
          }),
          {
            label: 'Footer links',
            itemLabel: (props) => props.fields.label.value || 'Link',
          },
        ),
      },
    }),
    home: singleton({
      label: 'Home',
      path: 'content/home',
      schema: {
        heroTitle: fields.text({ label: 'Hero title' }),
        heroLead: fields.text({ label: 'Hero lead', multiline: true }),
        primaryCtaLabel: fields.text({ label: 'Primary CTA label' }),
        primaryCtaHref: fields.text({ label: 'Primary CTA href' }),
        secondaryCtaLabel: fields.text({ label: 'Secondary CTA label' }),
        secondaryCtaHref: fields.text({ label: 'Secondary CTA href' }),
        featuredHeading: fields.text({ label: 'Featured heading' }),
        featuredLead: fields.text({ label: 'Featured lead', multiline: true }),
        passionsHeading: fields.text({ label: 'Passions heading' }),
        passions: fields.array(
          fields.object({
            title: fields.text({ label: 'Title' }),
            body: fields.text({ label: 'Body', multiline: true }),
            href: fields.text({ label: 'Link href' }),
          }),
          {
            label: 'Passion lines',
            itemLabel: (props) => props.fields.title.value || 'Passion',
          },
        ),
        ctaHeading: fields.text({ label: 'Closing CTA heading' }),
        ctaBody: fields.text({ label: 'Closing CTA body', multiline: true }),
        ctaLabel: fields.text({ label: 'Closing CTA label' }),
        ctaHref: fields.text({ label: 'Closing CTA href' }),
      },
    }),
    about: singleton({
      label: 'About',
      path: 'content/about',
      format: { contentField: 'body' },
      schema: {
        intro: fields.text({ label: 'Intro', multiline: true }),
        currently: fields.text({ label: 'Currently' }),
        portrait: fields.image({
          label: 'Portrait',
          directory: 'public/images',
          publicPath: '/images/',
        }),
        skillsHeading: fields.text({ label: 'Skills heading' }),
        skillGroups: fields.array(
          fields.object({
            label: fields.text({ label: 'Group label' }),
            items: fields.text({ label: 'Items (comma-separated)' }),
          }),
          {
            label: 'Skill groups',
            itemLabel: (props) => props.fields.label.value || 'Group',
          },
        ),
        body: fields.markdoc({ label: 'About body' }),
      },
    }),
    contact: singleton({
      label: 'Contact',
      path: 'content/contact',
      schema: {
        heading: fields.text({ label: 'Heading' }),
        blurb: fields.text({ label: 'Blurb', multiline: true }),
        email: fields.text({ label: 'Email' }),
        formEnabled: fields.checkbox({ label: 'Enable Netlify form', defaultValue: true }),
      },
    }),
  },
});
